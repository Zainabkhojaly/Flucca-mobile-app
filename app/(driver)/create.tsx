import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert, ActivityIndicator, Modal, TextInput, Pressable, Platform } from 'react-native';
import { router } from 'expo-router';
import { tripApi, offerApi } from '@/services/api';
import { Trip } from '@/types/api';
import { TripCard } from '@/components/trip/TripCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Card } from '@/components/ui/Card';
import { Ship, Users, MapPin, Calendar, Plus, Star } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { ratingApi } from '@/services/api';
import { Rating } from '@/types/api';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [myTrips, setMyTrips] = useState<Trip[]>([]);
  const [availableTrips, setAvailableTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // --- Negotiation state ---
  const [offersByTrip, setOffersByTrip] = useState<{ [tripId: string]: any[] }>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [redirectTripId, setRedirectTripId] = useState<string | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingTrip, setRatingTrip] = useState<Trip | null>(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);
  // Add a helper to check if a trip is already rated by the driver
  const [existingRatings, setExistingRatings] = useState<Rating[]>([]);
  // New: Track all private trips where driver has made an offer (not just myTrips)
  const [myOfferTrips, setMyOfferTrips] = useState<Trip[]>([]);
  // Offer modal state
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [offerPrice, setOfferPrice] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    console.log('DriverDashboard user:', user);
  }, [user]);

  // Unified fetchOffers for all private trips the driver is involved in
  const fetchOffers = async () => {
    if (!user) return;
    const trips = [...myTrips, ...myOfferTrips.filter(t => !myTrips.some(mt => (mt._id || mt.id) === (t._id || t.id)))].filter(t => t.type === 'private');
    const newOffersByTrip: { [tripId: string]: any[] } = {};
    for (const trip of trips) {
      try {
        const offers = await offerApi.getTripOffers(trip._id || trip.id);
        newOffersByTrip[trip._id || trip.id] = offers.filter(
          (o: any) => o.captain?._id === user.id || o.captain === user.id || o.captain?._id === user._id || o.captain === user._id
        );
      } catch (err) {
        // ignore
      }
    }
    setOffersByTrip(newOffersByTrip);
  };

  useEffect(() => {
    fetchOffers();
    const interval = setInterval(fetchOffers, 5000);
    return () => clearInterval(interval);
  }, [myTrips, myOfferTrips, user]);

  // New: Track all private trips where driver has made an offer
  useEffect(() => {
    if (!user) return;
    const fetchMyOfferTrips = async () => {
      try {
        const trips = await tripApi.getMyPrivateOfferTrips();
        setMyOfferTrips(trips);
      } catch (err) {
        setMyOfferTrips([]);
      }
    };
    fetchMyOfferTrips();
  }, [user, availableTrips, actionLoading, offersByTrip]);

  useEffect(() => {
    if (redirectTripId) {
      router.replace({ pathname: '/(driver)/tracking', params: { tripId: redirectTripId } } as any);
    }
  }, [redirectTripId]);

  // Accept/reject handlers now always refresh offers immediately
  const handleAccept = async (offerId: string) => {
    setActionLoading(offerId);
    try {
      await offerApi.acceptOffer(offerId);
      await fetchOffers();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to accept offer');
    } finally {
      setActionLoading(null);
    }
  };
  const handleReject = async (offerId: string) => {
    setActionLoading(offerId);
    try {
      await offerApi.rejectOffer(offerId);
      await fetchOffers();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to reject offer');
    } finally {
      setActionLoading(null);
    }
  };

  // Fetch ratings for this driver
  useEffect(() => {
    const fetchRatings = async () => {
      const driverId = user?.id || user?._id;
      if (!driverId) return;
      try {
        const ratings = await ratingApi.getCaptainRatings(driverId);
        setExistingRatings(ratings);
      } catch (err) {
        setExistingRatings([]);
      }
    };
    fetchRatings();
  }, [user, myTrips]);

  // Check for completed trips needing rating
  useEffect(() => {
    const unrated = myTrips.find((trip) => {
      if (trip.status !== 'Completed' || !trip.passengers || trip.passengers.length === 0) return false;
      const firstPassenger = trip.passengers[0];
      if (!firstPassenger) return false;
      const passengerId = typeof firstPassenger === 'string'
        ? firstPassenger
        : (firstPassenger as any)._id || (firstPassenger as any).id;
      if (!passengerId) return false;
      const tripId = trip._id || trip.id;
      if (!tripId) return false;
      return !existingRatings.some(r => r.tripId === tripId && r.passengerId === passengerId);
    });
    if (unrated) {
      setRatingTrip(unrated);
      setShowRatingModal(true);
    } else {
      setShowRatingModal(false);
      setRatingTrip(null);
    }
  }, [myTrips, existingRatings]);

  const handleSubmitRating = async () => {
    if (!ratingTrip || ratingValue === 0 || !user || !ratingTrip.passengers || ratingTrip.passengers.length === 0) return;
    const captainId = user.id || user._id;
    if (!captainId) {
      Alert.alert('Error', 'Driver ID missing, please re-login.');
      return;
    }
    setRatingSubmitting(true);
    try {
      const firstPassenger = ratingTrip.passengers[0];
      const passengerId = typeof firstPassenger === 'string'
        ? firstPassenger
        : (firstPassenger as any)._id || (firstPassenger as any).id;
      const tripId = ratingTrip._id || ratingTrip.id;
      if (!passengerId || !tripId) throw new Error('Missing required IDs');
      await ratingApi.createRating({
        tripId,
        passengerId,
        captainId,
        rating: ratingValue,
        comment: ratingComment,
      });
      setShowRatingModal(false);
      setRatingTrip(null);
      setRatingValue(0);
      setRatingComment('');
      await loadData();
      Alert.alert('Thank you!', 'Your rating has been submitted.');
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to submit rating');
    } finally {
      setRatingSubmitting(false);
    }
  };

  const loadData = async () => {
    try {
      setIsLoading(true);
      console.log('Loading driver dashboard data...');
      
      // Load available private trips
      console.log('Loading available private trips...');
      const availableTripsData = await tripApi.getAvailablePrivateTrips();
      console.log('Available trips loaded:', availableTripsData.length);
      setAvailableTrips(availableTripsData);
      
      // Load driver's own trips
      console.log('Loading driver\'s own trips...');
      const myTripsData = await tripApi.getMyTrips();
      console.log('My trips loaded:', myTripsData.length);
      setMyTrips(myTripsData);
      
    } catch (error: any) {
      console.error('Error loading data:', error);
      console.error('Error details:', error.response?.data);
      console.error('Error status:', error.response?.status);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleCreateTrip = () => {
    router.push('/(driver)/create-trip');
  };

  const handleSendOffer = (trip: Trip) => {
    setSelectedTrip(trip);
    setOfferPrice('');
    setShowOfferModal(true);
  };

  const handleSubmitOffer = async () => {
    if (!selectedTrip) return;
    if (!offerPrice || isNaN(Number(offerPrice))) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }
    try {
      const tripId = String(selectedTrip.id || selectedTrip._id);
      await offerApi.createOffer({
        tripId,
        price: Number(offerPrice),
        message: `I can take you from ${selectedTrip.from} to ${selectedTrip.to} for $${offerPrice}`
      });
      Alert.alert('Success', 'Offer sent successfully!');
      setShowOfferModal(false);
      setSelectedTrip(null);
      setOfferPrice('');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to send offer');
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <>
      {/* Rating Modal */}
      <Modal visible={showRatingModal} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: 'white', borderRadius: 16, padding: 24, width: '85%', alignItems: 'center' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Rate Passenger</Text>
            <Text style={{ color: '#6B7280', marginBottom: 12 }}>How was your experience with this passenger?</Text>
            <View style={{ flexDirection: 'row', marginBottom: 16 }}>
              {[1,2,3,4,5].map((star) => (
                <Pressable key={star} onPress={() => setRatingValue(star)}>
                  <Star size={32} color={star <= ratingValue ? '#FBBF24' : '#E5E7EB'} fill={star <= ratingValue ? '#FBBF24' : 'none'} style={{ marginHorizontal: 2 }} />
                </Pressable>
              ))}
            </View>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 8, width: '100%', marginBottom: 16 }}
              placeholder="Add a comment (optional)"
              value={ratingComment}
              onChangeText={setRatingComment}
              multiline
              numberOfLines={3}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'center', width: '100%' }}>
              <TouchableOpacity
                style={{ backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, marginRight: 8 }}
                onPress={handleSubmitRating}
                disabled={ratingSubmitting || ratingValue === 0}
              >
                <Text style={{ color: 'white', fontWeight: 'bold' }}>{ratingSubmitting ? 'Submitting...' : 'Submit'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ backgroundColor: '#E5E7EB', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 }}
                onPress={() => setShowRatingModal(false)}
                disabled={ratingSubmitting}
              >
                <Text style={{ color: '#374151', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Offer Modal */}
      <Modal visible={showOfferModal} transparent animationType="slide">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: 'white', borderRadius: 16, padding: 24, width: '85%', alignItems: 'center' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Send Offer</Text>
            <Text style={{ color: '#6B7280', marginBottom: 12 }}>Enter your price offer for this trip:</Text>
            <TextInput
              style={{ borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 8, width: '100%', marginBottom: 16, fontSize: 16 }}
              placeholder="Enter price (EGP)"
              value={offerPrice}
              onChangeText={setOfferPrice}
              keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'numeric'}
              autoFocus
            />
            <View style={{ flexDirection: 'row', justifyContent: 'center', width: '100%' }}>
              <TouchableOpacity
                style={{ backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8, marginRight: 8 }}
                onPress={handleSubmitOffer}
              >
                <Text style={{ color: 'white', fontWeight: 'bold' }}>Send</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ backgroundColor: '#E5E7EB', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 }}
                onPress={() => { setShowOfferModal(false); setSelectedTrip(null); setOfferPrice(''); }}
              >
                <Text style={{ color: '#374151', fontWeight: 'bold' }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Custom Blue Header */}
        <View style={{
          backgroundColor: '#006994',
          borderBottomLeftRadius: 18,
          borderBottomRightRadius: 18,
          paddingTop: 60, // increased for bigger header
          paddingBottom: 36,
          paddingHorizontal: 16,
          alignItems: 'center',
          marginBottom: 18,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 2,
        }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 32, textAlign: 'center', letterSpacing: 0.5 }}>
            Your Trip
          </Text>
          <Text style={{ color: '#e0e0e0', fontSize: 14, textAlign: 'center', marginTop: 6 }}>
            Manage and view your trips easily.
          </Text>
        </View>
        {/* Create Shared Trip Section Title */}
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 8, marginLeft: 24 }}>
          Create Shared Trip
        </Text>
        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={handleCreateTrip} activeOpacity={0.8}>
            <Card style={styles.actionCard}>
              <Plus size={24} color="#006994" />
              <Text style={styles.actionTitle}>Create Trip</Text>
              <Text style={styles.actionDescription}>Create a new public trip</Text>
            </Card>
          </TouchableOpacity>
        </View>

        {/* Available Private Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Private Trips</Text>
          {availableTrips.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No private trips available at the moment.</Text>
            </Card>
          ) : (
            availableTrips.map((trip) => (
              <View key={trip.id || trip._id} style={{ backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 }}>
                {/* Route */}
                <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#006994', marginBottom: 4 }}>{trip.from} → {trip.to}</Text>
                {/* Date & Time Row */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={{ color: '#64748b', marginRight: 16 }}>Date: {trip.date ? new Date(trip.date).toLocaleDateString() : '--'}</Text>
                  <Text style={{ color: '#64748b' }}>Time: {trip.time || '--'}</Text>
                </View>
                {/* Status Badge */}
                <View style={{ alignSelf: 'flex-start', backgroundColor: '#2563eb', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2, marginBottom: 8 }}>
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 13 }}>Private</Text>
                </View>
                {/* Action Button */}
                <TouchableOpacity
                  style={{ backgroundColor: '#006994', paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 8 }}
                  onPress={() => handleSendOffer(trip)}
                  activeOpacity={0.85}
                >
                  <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Send Offer</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* My Trips + Offered Trips (no duplicates) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Trips & Offers</Text>
          {myTrips.length === 0 && myOfferTrips.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>You haven't created or offered on any trips yet.</Text>
            </Card>
          ) : (
            [...myTrips, ...myOfferTrips.filter(t => !myTrips.some(mt => (mt._id || mt.id) === (t._id || t.id)))].map((trip) => (
              <View key={trip.id || trip._id}>
                <TripCard
                  trip={trip}
                  onPress={() => {}}
                  showDriverInfo={false}
                />
                {/* Negotiation UI for private trips where driver has made an offer */}
                {trip.type === 'private' && user && offersByTrip[trip._id || trip.id] && offersByTrip[trip._id || trip.id].length > 0 && (
                  <View style={{ backgroundColor: '#F0F9FF', borderRadius: 10, padding: 12, marginTop: 8, marginBottom: 8 }}>
                    <Text style={{ color: '#006994', fontWeight: 'bold', marginBottom: 4 }}>Negotiation Status</Text>
                    {offersByTrip[trip._id || trip.id].map((offer) => (
                      <View key={offer._id} style={{ marginBottom: 8 }}>
                        <Text>Offer Price: {offer.price} EGP</Text>
                        {offer.status === 'pending' && (
                          <Text style={{ color: '#6B7280', marginTop: 4 }}>Waiting for passenger approval</Text>
                        )}
                        {offer.status === 'counter' && offer.counterPrice && !trip.accepted && (
                          <View style={{ marginTop: 4 }}>
                            <Text style={{ color: '#D97706', fontWeight: 'bold' }}>New proposed price: {offer.counterPrice} EGP</Text>
                            {/* Only show Accept/Reject if driver is allowed to act */}
                            <View style={{ flexDirection: 'row', marginTop: 4 }}>
                              <TouchableOpacity
                                style={{ backgroundColor: '#10B981', padding: 8, borderRadius: 6, marginRight: 8 }}
                                onPress={() => handleAccept(offer._id)}
                                disabled={actionLoading === offer._id || trip.accepted}
                              >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>{actionLoading === offer._id ? 'Accepting...' : 'Accept New Price'}</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={{ backgroundColor: '#EF4444', padding: 8, borderRadius: 6 }}
                                onPress={() => handleReject(offer._id)}
                                disabled={actionLoading === offer._id || trip.accepted}
                              >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>{actionLoading === offer._id ? 'Rejecting...' : 'Reject'}</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        )}
                        {offer.status === 'accepted' && (
                          <Text style={{ color: '#10B981', fontWeight: 'bold', marginTop: 4 }}>Accepted</Text>
                        )}
                        {offer.status === 'rejected' && (
                          <Text style={{ color: '#EF4444', marginTop: 4 }}>Rejected</Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  actionsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  actionCard: {
    padding: 20,
    alignItems: 'center',
    margin: 0,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 8,
  },
  actionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    padding: 20,
  },
  offerButton: {
    backgroundColor: '#006994',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  offerButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
}); 