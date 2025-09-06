import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert, Linking, Platform, TextInput, Animated, StatusBar, ScrollView, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { tripApi, chatApi, ratingApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import MapView, { Marker, Polyline } from 'react-native-maps';
// If you get a module not found error, run: npx expo install expo-location
import * as Location from 'expo-location';
import { Trip, ChatMessage } from '@/types/api';

export const options = {
  headerShown: false,
};

const HEADER_HEIGHT = Platform.OS === 'ios' ? 120 : 100;

// Helper to check if coordinates are valid
function isValidCoord(coord: any) {
  return (
    coord &&
    typeof coord.latitude === 'number' &&
    typeof coord.longitude === 'number' &&
    !isNaN(coord.latitude) &&
    !isNaN(coord.longitude)
  );
}

export default function Tracking() {
  const { tripId, refresh } = useLocalSearchParams();
  const { user } = useAuth();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [captainLocation, setCaptainLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [passengerLocation, setPassengerLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTripDetails, setShowTripDetails] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt' | null>(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [review, setReview] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [hasRated, setHasRated] = useState<boolean | null>(null);

  // Load trip and poll for updates
  useEffect(() => {
    let isMounted = true;
    const fetchTrip = async () => {
      try {
        setLoading(true);
        const tripData = await tripApi.getTripById(String(tripId));
        if (isMounted) setTrip(tripData);
      } catch (err) {
        setError('Trip not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };
    if (tripId) fetchTrip();
    // If refresh param is present, always re-fetch
    if (refresh) fetchTrip();
    return () => { isMounted = false; };
  }, [tripId, refresh]);

  // After the main useEffect for loading trip
  useEffect(() => {
    if (!tripId) return;
    // If no captain assigned, poll every 3 seconds
    if (!trip || !(trip as any).captain) {
      const interval = setInterval(async () => {
        try {
          const tripData = await tripApi.getTripById(String(tripId));
          setTrip(tripData);
        } catch {}
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [tripId, trip]);

  // Poll for trip and location updates
  useEffect(() => {
    if (!tripId) return;
    let isMounted = true;
    const fetchTrip = async () => {
      try {
        const tripData = await tripApi.getTripById(String(tripId));
        if (isMounted) setTrip(tripData);
      } catch {}
    };
    const fetchLocation = async () => {
      try {
        const loc = await tripApi.getTripLocation(String(tripId));
        // Only update if location actually changed
        setCaptainLocation((prev) => {
          if (!prev || prev.latitude !== loc.latitude || prev.longitude !== loc.longitude) {
            return { latitude: loc.latitude, longitude: loc.longitude };
          }
          return prev;
        });
      } catch {}
    };
    fetchTrip();
    fetchLocation();
    const interval = setInterval(() => {
      fetchTrip();
      fetchLocation();
    }, 8000); // Increased interval for smoother performance
    return () => { isMounted = false; clearInterval(interval); };
  }, [tripId]);

  // Get passenger location (live, using expo-location)
  useEffect(() => {
    let isMounted = true;
    let locationInterval: any;
    const getPermissionAndLocation = async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        const mappedStatus = status === "undetermined" ? "prompt" : status;
        setLocationPermission(mappedStatus as "granted" | "denied" | "prompt");
        if (status !== 'granted') {
          setPassengerLocation(null);
          return;
        }
        const updateLocation = async () => {
          try {
            const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            setPassengerLocation((prev) => {
              if (!prev || prev.latitude !== loc.coords.latitude || prev.longitude !== loc.coords.longitude) {
                return { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
              }
              return prev;
            });
          } catch (e) {
            if (isMounted) setPassengerLocation(null);
          }
        };
        await updateLocation();
        locationInterval = setInterval(updateLocation, 8000); // Increased interval
      } catch (e) {
        setLocationPermission('denied');
        setPassengerLocation(null);
      }
    };
    getPermissionAndLocation();
    return () => { isMounted = false; if (locationInterval) clearInterval(locationInterval); };
  }, []);

  // Trip/captain info (safe)
  const captain = trip ? ((trip as any).captainUser || (trip as any).captain) : null;
  const captainPhone = captain?.phone;
  const tripStatus = trip ? (trip as any).status : undefined;

  // Stepper stages
  const statusStages = ['Started', 'Completed', 'Closed'];
  const currentStage = statusStages.indexOf(tripStatus);

  // Chat polling (optional, if you want to show chat preview or badge)
  useEffect(() => {
    if (!tripId || !trip) return; // <--- ADD THIS GUARD
    const captain = (trip as any).captainUser || (trip as any).captain;
    if (!captain) return; // <--- AND THIS GUARD
    let isMounted = true;
    const fetchMessages = async () => {
      try {
        // Robustly extract captain/driver ID
        let driverId = null;
        if (typeof captain === 'string') driverId = captain;
        else if (captain && typeof captain === 'object' && ('_id' in captain || 'id' in captain)) driverId = captain._id || captain.id;
        if (!driverId) return;
        const msgs = await chatApi.getMessages(driverId, String(tripId));
        if (isMounted) setChatMessages(msgs);
        // Optionally, set a badge/indicator for new messages
        if (isMounted && msgs && msgs.length > 0) {
          const lastMsg = msgs[msgs.length - 1];
          // If last message is not from the current user, show badge
          setHasNewMessage(lastMsg.senderId !== user?.id);
        }
      } catch {}
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [tripId, trip, user?.id]);

  // Check if passenger has already rated this trip
  useEffect(() => {
    const checkRating = async () => {
      if (trip && trip.status === 'Closed' && user?.id && (trip.id || trip._id)) {
        try {
          const rating = await ratingApi.getRatingForTripPassenger(String(trip.id || trip._id), String(user.id || user._id));
          setHasRated(!!rating);
        } catch {
          setHasRated(false);
        }
      } else {
        setHasRated(null);
      }
    };
    checkRating();
  }, [trip, user]);

  // Show rating modal only if trip is closed and passenger hasn't rated
  // Remove all references to showRating and setShowRating
  // Remove useEffect that sets showRating

  const handleSubmitRating = async () => {
    if (!trip) {
      Alert.alert('Trip not found.');
      return;
    }
    if (!selectedRating) {
      Alert.alert('Please select a rating!');
      return;
    }
    try {
      await ratingApi.createRating({ tripId: trip.id || trip._id, rating: selectedRating, review });
      setRatingSubmitted(true);
      Alert.alert('Thank you for your feedback!');
      router.replace('/(passenger)');
    } catch (err) {
      Alert.alert('Failed to submit rating.');
    }
  };

  // Loading & error states
  if (loading) return <LoadingSpinner />;
  if (error) return (
    <View style={styles.centered}><Text style={styles.error}>{error}</Text></View>
  );
  if (!trip) return (
    <View style={styles.centered}><Text style={styles.error}>Trip not found.</Text></View>
  );

  // Call handler
  const handleCall = () => {
    if (captainPhone) {
      Linking.openURL(`tel:${captainPhone}`);
    } else {
      Alert.alert('No phone number available for the captain.');
    }
  };

  // Chat handler (navigate to chat screen)
  const handleChat = () => {
    let captainId: string | null = null;
    if (captain) {
      if (typeof captain === 'string') captainId = captain;
      else if (typeof captain === 'object' && (captain._id || captain.id)) captainId = captain._id || captain.id;
    }
    // Log for debugging
    console.log('Navigating to chat with captainId:', captainId, 'tripId:', tripId);
    if (tripId && captainId) {
      router.push({ pathname: '/chat/[tripId]/[passengerId]', params: { tripId: String(tripId), passengerId: String(captainId) } });
    } else {
      Alert.alert('No captain found for this trip.');
    }
  };

  // Trip details modal content
  const TripDetailsModal = () => (
    <Modal visible={showTripDetails} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Voyage Details</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🚢</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>From</Text>
                <Text style={styles.detailValue}>{(trip as any).from?.name || (trip as any).from}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🏁</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>To</Text>
                <Text style={styles.detailValue}>{(trip as any).to?.name || (trip as any).to}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>📅</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={styles.detailValue}>{(trip as any).date ? new Date((trip as any).date).toLocaleString() : '---'}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>👥</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Seats</Text>
                <Text style={styles.detailValue}>{(trip as any).seats}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>⚓</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Captain</Text>
                <Text style={styles.detailValue}>{captain?.name || '---'}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailIcon}>🛥️</Text>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Boat ID</Text>
                <Text style={styles.detailValue}>{captain?.boatId || '---'}</Text>
              </View>
            </View>
            {(trip as any).price && (
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>💰</Text>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Price</Text>
                  <Text style={styles.detailValue}>{(trip as any).price} EGP</Text>
                </View>
              </View>
            )}
            {(trip as any).description && (
              <View style={styles.detailRow}>
                <Text style={styles.detailIcon}>📝</Text>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Description</Text>
                  <Text style={styles.detailValue}>{(trip as any).description}</Text>
                </View>
              </View>
            )}
          </ScrollView>
          <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowTripDetails(false)}>
            <Text style={styles.modalCloseText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // Map region
  const initialRegion = {
    latitude: captainLocation?.latitude || 24.0889,
    longitude: captainLocation?.longitude || 32.8998,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <StatusBar barStyle="light-content" />
      {/* Modern Gradient Header */}
      <LinearGradient
        colors={["#2563eb", "#1e40af"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
      >
        <TouchableOpacity style={styles.backButtonModern} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitleModern}>Live Tracking</Text>
        <Text style={styles.headerSubtitleModern}>Real-time maritime monitoring</Text>
      </LinearGradient>

      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: HEADER_HEIGHT + 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Map Section with Floating Status Card */}
        <View style={styles.mapContainerModern}>
          <MapView
            style={styles.map}
            initialRegion={initialRegion}
            region={captainLocation || passengerLocation ? {
              latitude: captainLocation?.latitude || passengerLocation?.latitude || 24.0889,
              longitude: captainLocation?.longitude || passengerLocation?.longitude || 32.8998,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            } : initialRegion}
            showsUserLocation={!!passengerLocation}
            showsMyLocationButton={Platform.OS === 'android'}
          >
            {isValidCoord(captainLocation) && (
              <Marker
                coordinate={captainLocation as { latitude: number; longitude: number }}
                title="Captain Now"
                pinColor="#2563eb"
              />
            )}
            {isValidCoord(passengerLocation) && (
              <Marker
                coordinate={passengerLocation as { latitude: number; longitude: number }}
                title="Your Location"
                pinColor="#00D4AA"
              />
            )}
            {isValidCoord(captainLocation) && isValidCoord(passengerLocation) && (
              <Polyline
                coordinates={[
                  captainLocation as { latitude: number; longitude: number },
                  passengerLocation as { latitude: number; longitude: number }
                ]}
                strokeColor="#2563eb"
                strokeWidth={3}
              />
            )}
          </MapView>
          {/* Floating Trip Status Card */}
          <View style={styles.floatingStatusCard}>
            <FontAwesome5 name="ship" size={20} color="#2563eb" style={{ marginRight: 8 }} />
            <Text style={styles.floatingStatusText}>{tripStatus || 'Status Unknown'}</Text>
          </View>
          {locationPermission === 'denied' && (
            <View style={styles.locationDeniedBanner}>
              <Text style={styles.locationDeniedText}>📍 Location permission required to show your position</Text>
            </View>
          )}
        </View>

        {/* Modern Stepper (Journey Progress) */}
        <View style={styles.cardModern}>
          <Text style={styles.cardTitleModern}>Journey Progress</Text>
          <View style={styles.stepperContainerModern}>
            {statusStages.map((stage, idx) => (
              <React.Fragment key={stage}>
                <View style={[styles.stepModern, idx <= currentStage ? styles.stepActiveModern : styles.stepInactiveModern]}>
                  <MaterialIcons name={idx === 0 ? "play-arrow" : idx === statusStages.length - 1 ? "flag" : "directions-boat"} size={20} color={idx <= currentStage ? '#fff' : '#2563eb'} />
                </View>
                {idx < statusStages.length - 1 && <View style={[styles.stepLineModern, idx < currentStage ? styles.stepLineActiveModern : styles.stepLineInactiveModern]} />}
              </React.Fragment>
            ))}
          </View>
          <View style={styles.stageLabelsModern}>
            {statusStages.map((stage, idx) => (
              <Text key={stage} style={[styles.stageLabelModern, idx <= currentStage ? styles.stageLabelActiveModern : styles.stageLabelInactiveModern]}>
                {stage}
              </Text>
            ))}
          </View>
        </View>

        {/* Captain Info Card Modernized */}
        <View style={styles.cardModern}>
          <View style={styles.captainHeaderModern}>
            <View style={styles.captainAvatarModern}>
              <FontAwesome5 name="user-tie" size={28} color="#2563eb" />
            </View>
            <View style={styles.captainInfoModern}>
              <Text style={styles.captainNameModern}>{captain?.name || 'Captain'}</Text>
              <Text style={styles.captainDetailsModern}>{captain?.boatType || 'Vessel'} • {captain?.boatId || 'N/A'}</Text>
            </View>
          </View>
          <View style={styles.actionButtonContainerModern}>
            <TouchableOpacity style={[styles.actionButtonModern, styles.messageButtonModern]} onPress={handleChat}>
              <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
              <Text style={styles.actionButtonTextModern}>Message</Text>
              {hasNewMessage && (
                <View style={styles.newMessageBadgeModern}>
                  <Text style={styles.newMessageTextModern}>!</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButtonModern, styles.callButtonModern]} onPress={handleCall}>
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.actionButtonTextModern}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButtonModern, styles.detailsButtonModern]} onPress={() => setShowTripDetails(true)}>
              <Ionicons name="information-circle" size={20} color="#fff" />
              <Text style={styles.actionButtonTextModern}>Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Trip Details Modal and Rating UI remain unchanged for now */}
        {showTripDetails && <TripDetailsModal />}
        {trip && trip.status === 'Closed' && !ratingSubmitted && hasRated === false && (
          <View style={styles.cardModern}>
            <Text style={styles.cardTitleModern}>⭐ Rate Your Maritime Experience</Text>
            <Text style={styles.ratingSubtitleModern}>How was your voyage today?</Text>
            <View style={styles.starsContainerModern}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setSelectedRating(star)} style={styles.starButtonModern}>
                  <FontAwesome5 name="star" size={28} color={selectedRating >= star ? '#FBBF24' : '#E5E7EB'} />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              placeholder="Share your voyage experience..."
              placeholderTextColor="#94A3B8"
              style={styles.reviewInputModern}
              value={review}
              onChangeText={setReview}
              multiline
              numberOfLines={3}
            />
            <TouchableOpacity style={styles.submitRatingButtonModern} onPress={handleSubmitRating}>
              <Text style={styles.submitRatingTextModern}>Submit Rating</Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC', // keep background, but ensure no top margin/padding
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: '#0077B6',
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#0077B6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  backButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: 16,
    padding: 10,
    zIndex: 1,
  },
  backButtonText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#D0E8F2',
    textAlign: 'center',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 20,
  },
  mapContainer: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    position: 'relative',
  },
  map: {
    height: 280,
    width: '100%',
  },
  locationDeniedBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    padding: 12,
    alignItems: 'center',
  },
  locationDeniedText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  mapOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backdropFilter: 'blur(10px)',
  },
  trackingStatusText: {
    color: '#0066CC',
    fontSize: 14,
    fontWeight: '600',
  },
  stepperCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  stepperTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 20,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  stepActive: {
    backgroundColor: '#0066CC',
    borderColor: '#0066CC',
  },
  stepInactive: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
  stepText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepTextActive: {
    color: '#fff',
  },
  stepTextInactive: {
    color: '#94A3B8',
  },
  stepLine: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: '#0066CC',
  },
  stepLineInactive: {
    backgroundColor: '#E2E8F0',
  },
  stageLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  stageLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  stageLabelActive: {
    color: '#0066CC',
  },
  stageLabelInactive: {
    color: '#94A3B8',
  },
  captainCard: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    backgroundColor: '#fff',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  captainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  captainAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#0066CC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  captainAvatarText: {
    fontSize: 28,
    color: '#fff',
  },
  captainInfo: {
    flex: 1,
  },
  captainName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  captainDetails: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  actionButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    position: 'relative',
  },
  messageButton: {
    backgroundColor: '#00D4AA',
  },
  callButton: {
    backgroundColor: '#3B82F6',
  },
  detailsButton: {
    backgroundColor: '#8B5CF6',
  },
  actionButtonIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  newMessageBadge: {
    position: 'absolute',
    top: -6,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  newMessageText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  error: {
    color: '#EF4444',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxHeight: '85%',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0066CC',
    marginBottom: 20,
    textAlign: 'center',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailIcon: {
    fontSize: 24,
    marginRight: 16,
    marginTop: 2,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
  },
  modalCloseButton: {
    backgroundColor: '#0066CC',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 20,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  ratingCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  ratingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0066CC',
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingSubtitle: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 24,
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 36,
  },
  starActive: {
    color: '#FBBF24',
    textShadowColor: '#F59E0B',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  starInactive: {
    color: '#E5E7EB',
  },
  reviewInput: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
    backgroundColor: '#FAFBFC',
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 24,
    fontWeight: '400',
  },
  submitRatingButton: {
    backgroundColor: '#0066CC',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  submitRatingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  gradientHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#0077B6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  backButtonModern: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 36,
    left: 16,
    padding: 10,
    zIndex: 1,
  },
  headerTitleModern: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  headerSubtitleModern: {
    fontSize: 16,
    color: '#D0E8F2',
    textAlign: 'center',
    fontWeight: '500',
  },
  mapContainerModern: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    position: 'relative',
  },
  floatingStatusCard: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  floatingStatusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  mapOverlayModern: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backdropFilter: 'blur(10px)',
  },
  cardModern: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  cardTitleModern: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 20,
  },
  stepperContainerModern: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  stepModern: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  stepActiveModern: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  stepInactiveModern: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
  },
  stepLineModern: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 4,
  },
  stepLineActiveModern: {
    backgroundColor: '#2563eb',
  },
  stepLineInactiveModern: {
    backgroundColor: '#E2E8F0',
  },
  stageLabelsModern: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  stageLabelModern: {
    fontSize: 12,
    fontWeight: '600',
  },
  stageLabelActiveModern: {
    color: '#2563eb',
  },
  stageLabelInactiveModern: {
    color: '#94A3B8',
  },
  captainHeaderModern: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  captainAvatarModern: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E0E7FF', // Lighter background for avatar
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  captainInfoModern: {
    flex: 1,
  },
  captainNameModern: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  captainDetailsModern: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  actionButtonContainerModern: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButtonModern: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    position: 'relative',
  },
  messageButtonModern: {
    backgroundColor: '#2563eb',
  },
  callButtonModern: {
    backgroundColor: '#3B82F6',
  },
  detailsButtonModern: {
    backgroundColor: '#8B5CF6',
  },
  actionButtonIconModern: {
    fontSize: 20,
    marginBottom: 4,
  },
  actionButtonTextModern: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  newMessageBadgeModern: {
    position: 'absolute',
    top: -6,
    right: 8,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  newMessageTextModern: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  reviewInputModern: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
    backgroundColor: '#FAFBFC',
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 24,
    fontWeight: '400',
  },
  submitRatingButtonModern: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  submitRatingTextModern: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  starsContainerModern: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  starButtonModern: {
    padding: 4,
  },
  ratingSubtitleModern: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 24,
    textAlign: 'center',
    fontWeight: '500',
  },
});