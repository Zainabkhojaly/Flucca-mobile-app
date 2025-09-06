import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ActivityIndicator, Alert, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { offerApi, tripApi } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';

export default function OffersPage() {
  const { tripId } = useLocalSearchParams();
  const [tripIdStr, setTripIdStr] = useState('');
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counterInputs, setCounterInputs] = useState<{ [offerId: string]: string }>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null); // offerId being acted on
  const [debugTripId, setDebugTripId] = useState<string>('');
  const [tripStatus, setTripStatus] = useState<string | null>(null);

  // Always try to get tripId from both params and AsyncStorage
  useEffect(() => {
    const getTripId = async () => {
      let finalTripId = '';
      if (tripId) finalTripId = tripId as string;
      if (!finalTripId) {
        const storedTripId = await AsyncStorage.getItem('privateTripId');
        if (storedTripId) finalTripId = storedTripId;
      }
      setTripIdStr(finalTripId);
      setDebugTripId(finalTripId);
      // Fetch trip status
      if (finalTripId) {
        try {
          const trip = await tripApi.getTripById(finalTripId);
          setTripStatus(trip.status);
        } catch {
          setTripStatus(null);
        }
      } else {
        setTripStatus(null);
      }
    };
    getTripId();
  }, [tripId]);

  const fetchOffers = async () => {
    if (!tripIdStr) {
      setOffers([]);
      setLoading(false);
      setError('No tripId found. Please create a private trip first.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await offerApi.getTripOffers(tripIdStr);
      setOffers(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tripIdStr) {
      fetchOffers();
      // Also fetch trip status
      (async () => {
        try {
          const trip = await tripApi.getTripById(tripIdStr);
          setTripStatus(trip.status);
        } catch {
          setTripStatus(null);
        }
      })();
    }
  }, [tripIdStr]);

  // Poll for trip acceptance and redirect if accepted
  useEffect(() => {
    if (!tripIdStr) return;
    let isMounted = true;
    const pollTripAccepted = async () => {
      try {
        const trip = await tripApi.getTripById(tripIdStr);
        if (isMounted && trip.accepted && trip.status !== 'Closed') {
          router.replace({ pathname: '/(passenger)/tracking', params: { tripId: tripIdStr, refresh: Date.now() } });
        }
      } catch {}
    };
    const interval = setInterval(pollTripAccepted, 4000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [tripIdStr]);

  // Check if trip is accepted, then redirect to tracking
  const checkTripAcceptedAndRedirect = async () => {
    if (!tripIdStr) return;
    try {
      const trip = await tripApi.getTripById(tripIdStr);
      if (trip.accepted && trip.status !== 'Closed') {
        router.replace({ pathname: '/(passenger)/tracking', params: { tripId: tripIdStr } });
      }
    } catch (err) {
      // ignore
    }
  };

  const handleAccept = async (offerId: string) => {
    setActionLoading(offerId);
    try {
      await offerApi.acceptOffer(offerId);
      await fetchOffers();
      // Always re-fetch trip data and force navigation to tracking with a refresh
      const trip = await tripApi.getTripById(tripIdStr);
      if (trip.accepted) {
        router.replace({ pathname: '/(passenger)/tracking', params: { tripId: tripIdStr, refresh: Date.now() } });
        return; // Stop here to avoid double navigation
      }
      // Fallback: always navigate to tracking after accepting
      router.replace({ pathname: '/(passenger)/tracking', params: { tripId: tripIdStr, refresh: Date.now() } });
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

  const handleCounter = async (offerId: string) => {
    const price = counterInputs[offerId];
    if (!price || isNaN(Number(price))) {
      Alert.alert('Invalid Price', 'Please enter a valid counter price.');
      return;
    }
    setActionLoading(offerId);
    try {
      await offerApi.counterOffer(offerId, { counterPrice: Number(price) });
      setCounterInputs((prev) => ({ ...prev, [offerId]: '' }));
      await fetchOffers();
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || err?.message || 'Failed to send counter offer');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 16, color: '#6B7280' }}>Loading offers...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: 'red', fontSize: 18, marginBottom: 12 }}>Error: {error}</Text>
      </View>
    );
  }

  if (tripStatus === 'Closed') {
    return (
      <View style={styles.centered}>
        <Text style={{ color: '#64748b', fontSize: 18, marginBottom: 12 }}>This trip is closed and no longer available for offers.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f6fa' }}>
      {/* Blue Header Section */}
      <View style={styles.blueHeader}>
        <Text style={styles.blueHeaderText}>Offers for Your Private Trip</Text>
        <Text style={styles.blueHeaderSubtext}>Plan your perfect maritime experience</Text>
      </View>
      
      {/* Captains Responding Badge - Outside header */}
      <View style={styles.badgeSection}>
        <View style={styles.badgeRow}>
          <View style={styles.badgeDot} />
          <Ionicons name="boat" size={18} color="#2563eb" style={{ marginHorizontal: 4 }} />
          <Text style={styles.badgeText}>CAPTAINS ARE RESPONDING</Text>
        </View>
        <Text style={styles.subheader}>We're finding the best captains for your journey</Text>
        <View style={styles.loadingRow}>
          <View style={styles.dot} /><View style={[styles.dot, { opacity: 0.7 }]} /><View style={[styles.dot, { opacity: 0.4 }]} />
          <Text style={styles.loadingText}>Finding offers...</Text>
        </View>
      </View>

      {/* Actions Bar */}
      <View style={styles.actionsBar}>
        <Text style={styles.actionsText}>{offers.length} offers available</Text>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity style={styles.actionBtn} onPress={fetchOffers}>
            <Ionicons name="refresh" size={18} color="#2563eb" />
          </TouchableOpacity>
        </View>
      </View>
      {/* Offers List */}
      <ScrollView contentContainerStyle={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {offers.map((offer, index) => {
            const canPassengerAct = offer.status === 'pending' && !offer.counterPrice;
            return (
              <View key={offer._id || offer.id} style={styles.offerCard}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={styles.captainIcon}><Ionicons name="boat" size={24} color="#2563eb" /></View>
                  <View style={{ marginLeft: 10 }}>
                    <Text style={styles.captainName}>{offer.captain?.name || 'Captain'}</Text>
                    <Text style={styles.captainInfo}>Boat: {offer.captain?.boatType || 'N/A'} | Phone: {offer.captain?.phone || 'N/A'}</Text>
                  </View>
                </View>
                <Text style={styles.priceLabel}>Offer Price</Text>
                <Text style={styles.priceValue}>{offer.price} EGP</Text>
                {offer.status === 'counter' && offer.counterPrice && (
                  <Text style={styles.counterPrice}>New Price: {offer.counterPrice} EGP (Waiting for captain approval)</Text>
                )}
                <Text style={styles.statusText}>Status: <Text style={{ fontWeight: 'bold' }}>{offer.status}</Text></Text>
                {canPassengerAct && (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={[styles.actionBtnMain, { backgroundColor: '#10B981' }]}
                      onPress={() => handleAccept(offer._id || offer.id)}
                      disabled={actionLoading === (offer._id || offer.id) || offer.status === 'accepted'}
                    >
                      <Text style={styles.actionBtnText}>{actionLoading === (offer._id || offer.id) ? 'Accepting...' : 'Accept'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtnMain, { backgroundColor: '#EF4444' }]}
                      onPress={() => handleReject(offer._id || offer.id)}
                      disabled={actionLoading === (offer._id || offer.id) || offer.status === 'rejected' || offer.status === 'accepted'}
                    >
                      <Text style={styles.actionBtnText}>{actionLoading === (offer._id || offer.id) ? 'Rejecting...' : 'Reject'}</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {canPassengerAct && (
                  <View style={styles.counterRow}>
                    <TextInput
                      style={styles.counterInput}
                      placeholder="Counter Price"
                      keyboardType="numeric"
                      value={counterInputs[offer._id || offer.id] || ''}
                      onChangeText={(text) => setCounterInputs((prev) => ({ ...prev, [offer._id || offer.id]: text }))}
                      editable={actionLoading !== (offer._id || offer.id) && offer.status !== 'accepted'}
                    />
                    <TouchableOpacity
                      style={[styles.actionBtnMain, { backgroundColor: '#F59E42', marginLeft: 8 }]}
                      onPress={() => handleCounter(offer._id || offer.id)}
                      disabled={actionLoading === (offer._id || offer.id) || offer.status === 'accepted'}
                    >
                      <Text style={styles.actionBtnText}>{actionLoading === (offer._id || offer.id) ? 'Sending...' : 'Counter'}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>
        {/* Info Bar */}
        <View style={styles.infoBar}>
          <Text style={styles.infoBarText}>All captains are verified and insured. Your safety is our priority.</Text>
        </View>
      </ScrollView>
      {/* Floating Refresh Button */}
      <TouchableOpacity style={styles.fab} onPress={fetchOffers}>
        <Ionicons name="refresh" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f6fa' },
  
  // New Blue Header Styles
  blueHeader: {
    backgroundColor: '#2563eb',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  blueHeaderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  blueHeaderSubtext: {
    fontSize: 16,
    color: '#e0e7ff',
    textAlign: 'center',
  },
  
  // Badge Section (moved outside header)
  badgeSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  badgeRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    paddingHorizontal: 16, 
    paddingVertical: 6, 
    marginBottom: 10, 
    shadowColor: '#2563eb', 
    shadowOpacity: 0.08, 
    shadowRadius: 8, 
    elevation: 2 
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563eb' },
  badgeText: { color: '#2563eb', fontWeight: 'bold', fontSize: 13, letterSpacing: 1, marginLeft: 4 },
  subheader: { fontSize: 15, color: '#64748b', textAlign: 'center', marginBottom: 8 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2563eb', marginHorizontal: 2 },
  loadingText: { color: '#64748b', fontSize: 13, marginLeft: 6 },
  
  // Rest of the existing styles
  actionsBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 4 },
  actionsText: { color: '#2563eb', fontWeight: 'bold', fontSize: 15 },
  actionBtn: { backgroundColor: '#fff', borderRadius: 10, padding: 8, marginLeft: 6, shadowColor: '#2563eb', shadowOpacity: 0.08, shadowRadius: 4, elevation: 1 },
  offerCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginBottom: 18, width: '100%', elevation: 2, shadowColor: '#2563eb', shadowOpacity: 0.06, shadowRadius: 8 },
  captainIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e0e7ff', alignItems: 'center', justifyContent: 'center' },
  captainName: { fontWeight: 'bold', fontSize: 16, color: '#2563eb' },
  captainInfo: { color: '#64748b', fontSize: 13 },
  priceLabel: { color: '#64748b', fontSize: 13, marginTop: 8 },
  priceValue: { color: '#2563eb', fontWeight: 'bold', fontSize: 22, marginBottom: 4 },
  counterPrice: { color: '#f59e42', fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
  statusText: { color: '#64748b', fontSize: 13, marginBottom: 4 },
  actionsRow: { flexDirection: 'row', marginTop: 10, marginBottom: 4 },
  actionBtnMain: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginHorizontal: 2 },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  counterRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  counterInput: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 6, padding: 8, width: 90, fontSize: 15, backgroundColor: '#f9fafb' },
  infoBar: { backgroundColor: '#fff', borderRadius: 14, padding: 12, alignItems: 'center', marginTop: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  infoBarText: { color: '#64748b', fontSize: 13 },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: '#2563eb', alignItems: 'center', justifyContent: 'center', shadowColor: '#2563eb', shadowOpacity: 0.18, shadowRadius: 8, elevation: 4 },
});