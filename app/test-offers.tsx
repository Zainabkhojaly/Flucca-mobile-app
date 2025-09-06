import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { offerApi, tripApi } from '../services/api';

export default function TestOffersPage() {
  const [tripId, setTripId] = useState<string>('');
  const [offers, setOffers] = useState<any[]>([]);
  const [allTrips, setAllTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStoredTripId();
    loadAllTrips();
  }, []);

  const loadStoredTripId = async () => {
    try {
      const storedTripId = await AsyncStorage.getItem('privateTripId');
      console.log('Stored tripId:', storedTripId);
      setTripId(storedTripId || '');
    } catch (error) {
      console.error('Error loading tripId:', error);
    }
  };

  const loadAllTrips = async () => {
    try {
      setLoading(true);
      const trips = await tripApi.getMyTrips();
      console.log('All trips:', trips);
      setAllTrips(trips);
    } catch (error) {
      console.error('Error loading trips:', error);
      Alert.alert('Error', 'Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  const testGetOffers = async () => {
    if (!tripId) {
      Alert.alert('Error', 'Please enter a trip ID');
      return;
    }

    try {
      setLoading(true);
      console.log('Testing getOffers for tripId:', tripId);
      const data = await offerApi.getTripOffers(tripId);
      console.log('Offers received:', data);
      setOffers(data);
      Alert.alert('Success', `Found ${data.length} offers`);
    } catch (error: any) {
      console.error('Error getting offers:', error);
      Alert.alert('Error', `Failed to get offers: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testCreateOffer = async () => {
    if (!tripId) {
      Alert.alert('Error', 'Please enter a trip ID');
      return;
    }

    try {
      setLoading(true);
      console.log('Testing createOffer for tripId:', tripId);
      const offer = await offerApi.createOffer({
        tripId: tripId,
        price: 100,
        message: 'Test offer from debug page'
      });
      console.log('Offer created:', offer);
      Alert.alert('Success', 'Test offer created successfully');
      testGetOffers(); // Refresh offers
    } catch (error: any) {
      console.error('Error creating offer:', error);
      Alert.alert('Error', `Failed to create offer: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearStorage = async () => {
    try {
      await AsyncStorage.removeItem('privateTripId');
      setTripId('');
      Alert.alert('Success', 'Storage cleared');
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Offers Debug Page</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Trip ID</Text>
        <TextInput
          style={styles.input}
          value={tripId}
          onChangeText={setTripId}
          placeholder="Enter trip ID"
        />
        <TouchableOpacity onPress={loadStoredTripId} style={styles.button}>
          <Text style={styles.buttonText}>Load Stored Trip ID</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test Actions</Text>
        <TouchableOpacity onPress={testGetOffers} style={styles.button} disabled={loading}>
          <Text style={styles.buttonText}>Test Get Offers</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={testCreateOffer} style={styles.button} disabled={loading}>
          <Text style={styles.buttonText}>Test Create Offer</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={loadAllTrips} style={styles.button} disabled={loading}>
          <Text style={styles.buttonText}>Load All Trips</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={clearStorage} style={styles.button}>
          <Text style={styles.buttonText}>Clear Storage</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>All Trips ({allTrips.length})</Text>
        {allTrips.map((trip, index) => (
          <View key={trip._id || trip.id} style={styles.tripItem}>
            <Text style={styles.tripText}>
              {index + 1}. {trip.from} → {trip.to}
            </Text>
            <Text style={styles.tripId}>ID: {trip._id || trip.id}</Text>
            <Text style={styles.tripType}>Type: {trip.type}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Offers ({offers.length})</Text>
        {offers.map((offer, index) => (
          <View key={offer._id || offer.id} style={styles.offerItem}>
            <Text style={styles.offerText}>
              {index + 1}. Price: {offer.price} EGP
            </Text>
            <Text style={styles.offerId}>ID: {offer._id || offer.id}</Text>
            <Text style={styles.offerStatus}>Status: {offer.status}</Text>
            <Text style={styles.offerCaptain}>Captain: {offer.captain?.name || 'Unknown'}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#006994',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginLeft: 16,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#006994',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  tripItem: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tripText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  tripId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  tripType: {
    fontSize: 12,
    color: '#6B7280',
  },
  offerItem: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  offerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  offerId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  offerStatus: {
    fontSize: 12,
    color: '#6B7280',
  },
  offerCaptain: {
    fontSize: 12,
    color: '#6B7280',
  },
}); 