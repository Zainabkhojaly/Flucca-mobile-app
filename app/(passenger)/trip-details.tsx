import React, { useEffect, useState } from 'react';
import { View, Text, Button, ActivityIndicator, Alert, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { tripApi, bookingApi } from '@/services/api';
import { Trip } from '@/types/api';
import { Ionicons, MaterialIcons, FontAwesome5, Entypo, Feather } from '@expo/vector-icons';
import { API_BASE_URL } from '@/services/api';

export default function TripDetails() {
  const { tripId, id } = useLocalSearchParams();
  const actualTripId = tripId || id;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // Helper: Calculate available seats
  const availableSeats = trip ? trip.seats - (trip.passengers?.length || 0) : 0;
  const totalPrice = trip ? trip.price * selectedSeats : 0;

  // Stepper status
  const statusOrder = ['Started', 'Completed', 'Closed'];
  const currentStatusIdx = statusOrder.indexOf(trip?.status || 'Started');

  useEffect(() => {
    const loadTrip = async () => {
      try {
        setLoading(true);
        const tripData = await tripApi.getTripById(String(actualTripId));
        setTrip(tripData);
      } catch (error) {
        setTrip(null);
      } finally {
        setLoading(false);
      }
    };
    if (actualTripId) {
      loadTrip();
    }
  }, [actualTripId]);

  // Refresh trip data before booking
  const fetchLatestTrip = async () => {
    setRefreshing(true);
    try {
      const latestTrip = await tripApi.getTripById(String(actualTripId));
      setTrip(latestTrip);
      return latestTrip;
    } catch (err) {
      Alert.alert('Error', 'Failed to refresh trip data.');
      return null;
    } finally {
      setRefreshing(false);
    }
  };

  const handleBook = async () => {
    setBooking(true);
    try {
      // Fetch latest trip data before booking
      const latestTrip = await fetchLatestTrip();
      if (!latestTrip) return;
      const latestAvailableSeats = latestTrip.seats - (latestTrip.passengers?.length || 0);
      if (selectedSeats > latestAvailableSeats) {
        Alert.alert('Sorry', 'Not enough seats available. Please try again.');
        setTrip(latestTrip); // update UI with latest data
        return;
      }
      await bookingApi.bookTrip({ tripId: String(actualTripId), seats: selectedSeats });
      Alert.alert('Success', 'Trip booked successfully!');
      router.replace({ pathname: '/(passenger)/tracking', params: { tripId: String(actualTripId) } });
    } catch (err) {
      let message = 'Booking failed';
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'message' in err.response.data) {
        message = String(err.response.data.message);
      } else if (err instanceof Error) {
        message = err.message;
      } else if (typeof err === 'string') {
        message = err;
      } else {
        message = String(err);
      }
      Alert.alert('Error', message);
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#006994" style={{ marginTop: 32 }} />;
  if (!trip) return <Text style={{ color: 'red', margin: 32 }}>Trip not found.</Text>;

  // Stepper icons
  const stepperIcons = [
    <Ionicons name="play" size={20} color="#fff" />, // Started
    <Feather name="check" size={20} color="#fff" />, // Completed
    <Feather name="lock" size={20} color="#fff" />, // Closed
  ];
  const stepperColors = [
    '#2563eb', // Started - blue
    '#16a34a', // Completed - green
    '#6b7280', // Closed - gray
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={{ flex: 1, backgroundColor: '#f0f6fa' }} contentContainerStyle={{ padding: 0 }}>
        {/* Custom Blue Header */}
        <View style={{ backgroundColor: '#2563eb', paddingTop: 48, paddingBottom: 24, alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, marginBottom: 8 }}>
          <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold', letterSpacing: 0.5 }}>Trip Details</Text>
        </View>
        <View style={{ padding: 16 }}>
          {/* Boat Image (if present) */}
          {trip.captainUser?.boatImage ? (
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <Image
                source={{ uri: trip.captainUser.boatImage.startsWith('http') ? trip.captainUser.boatImage : `${API_BASE_URL}${trip.captainUser.boatImage}` }}
                style={{ width: '100%', height: 200, borderRadius: 20, resizeMode: 'cover' }}
              />
            </View>
          ) : (
            <Text style={{ color: 'red', marginBottom: 16 }}>No boat image found for this captain.</Text>
          )}
          {/* Stepper */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 24 }}>
            {statusOrder.map((stage, idx) => {
              const isActive = idx <= currentStatusIdx;
              return (
                <React.Fragment key={stage}>
                  <View style={{ alignItems: 'center' }}>
                    <View style={{
                      width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center',
                      backgroundColor: isActive ? stepperColors[idx] : '#e5e7eb',
                      marginBottom: 4,
                    }}>
                      {stepperIcons[idx]}
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: isActive ? '#111' : '#9ca3af' }}>{stage}</Text>
                  </View>
                  {idx < 2 && (
                    <View style={{ width: 40, height: 4, backgroundColor: currentStatusIdx > idx ? '#2563eb' : '#e5e7eb', alignSelf: 'center' }} />
                  )}
                </React.Fragment>
              );
            })}
          </View>

          {/* Captain Info */}
          <View style={{ backgroundColor: '#2563eb', borderRadius: 24, padding: 20, marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              <View style={{ width: 64, height: 64, backgroundColor: '#3b82f6', borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 }}>
                <FontAwesome5 name="anchor" size={32} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 2 }}>{trip.captainUser?.name || 'Captain'}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="star" size={18} color="#facc15" />
                  <Text style={{ color: '#fff', fontWeight: '600', marginLeft: 4 }}>{trip.rating || '--'}</Text>
                  <Text style={{ color: '#fff', marginLeft: 12, fontSize: 16 }}>• 127 voyages</Text>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <MaterialIcons name="access-time" size={20} color="#fff" />
                <Text style={{ color: '#fff', marginTop: 4, fontSize: 14 }}>Departure</Text>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{trip.time}</Text>
              </View>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <FontAwesome5 name="users" size={20} color="#fff" />
                <Text style={{ color: '#fff', marginTop: 4, fontSize: 14 }}>Available</Text>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{availableSeats} seats</Text>
              </View>
              <View style={{ alignItems: 'center', flex: 1 }}>
                <FontAwesome5 name="ship" size={20} color="#fff" />
                <Text style={{ color: '#fff', marginTop: 4, fontSize: 14 }}>Boat Type</Text>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{trip.captainUser?.boatType || '---'}</Text>
              </View>
            </View>
          </View>

          {/* Trip Info Card */}
          <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#2563eb', marginBottom: 12 }}>Trip Information</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>From:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.from}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>To:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.to}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>Date:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.date}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>Time:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.time}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>Price per passenger:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>${trip.price}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>Seats:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.seats}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text style={{ color: '#111', fontWeight: '600' }}>Status:</Text>
              <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.status}</Text>
            </View>
            {trip.captainUser?.boatType && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text style={{ color: '#111', fontWeight: '600' }}>Boat Type:</Text>
                <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>{trip.captainUser.boatType}</Text>
              </View>
            )}
          </View>

          {/* Route Details Card */}
          <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#2563eb', marginBottom: 12 }}>Route Details</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Entypo name="location-pin" size={24} color="#2563eb" />
              <Text style={{ marginLeft: 8, fontWeight: '600', color: '#111' }}>{trip.from}</Text>
              <Text style={{ marginLeft: 8, color: '#6b7280' }}>Departure Point</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Entypo name="location-pin" size={24} color="#2563eb" />
              <Text style={{ marginLeft: 8, fontWeight: '600', color: '#111' }}>{trip.to}</Text>
              <Text style={{ marginLeft: 8, color: '#6b7280' }}>Destination</Text>
            </View>
          </View>

          {/* Trip Image and Description Card */}
          {(trip.image || trip.description) && (
            <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#2563eb', marginBottom: 12 }}>Trip Details</Text>
              {trip.image && (
                <View style={{ marginBottom: 16 }}>
                  <Image source={{ uri: trip.image }} style={{ width: '100%', height: 180, borderRadius: 16, resizeMode: 'cover' }} />
                </View>
              )}
              {trip.description && (
                <View style={{ backgroundColor: '#f0f6fa', borderRadius: 12, padding: 12 }}>
                  <Text style={{ color: '#111', fontSize: 15 }}>{trip.description}</Text>
                </View>
              )}
            </View>
          )}

          {/* Seat Selection and Booking */}
          <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#2563eb', marginBottom: 12 }}>Select Seats</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => setSelectedSeats(Math.max(1, selectedSeats - 1))}
                disabled={selectedSeats <= 1 || booking}
                style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: selectedSeats <= 1 ? '#e5e7eb' : '#2563eb', justifyContent: 'center', alignItems: 'center', marginHorizontal: 12 }}
              >
                <Feather name="minus" size={28} color={selectedSeats <= 1 ? '#9ca3af' : '#fff'} />
              </TouchableOpacity>
              <View style={{ alignItems: 'center', marginHorizontal: 12 }}>
                <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#2563eb' }}>{selectedSeats}</Text>
                <Text style={{ color: '#6b7280', fontSize: 16 }}>{selectedSeats === 1 ? 'Passenger' : 'Passengers'}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedSeats(Math.min(availableSeats, selectedSeats + 1))}
                disabled={selectedSeats >= availableSeats || availableSeats <= 0 || booking}
                style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: selectedSeats >= availableSeats || availableSeats <= 0 ? '#e5e7eb' : '#2563eb', justifyContent: 'center', alignItems: 'center', marginHorizontal: 12 }}
              >
                <Feather name="plus" size={28} color={selectedSeats >= availableSeats || availableSeats <= 0 ? '#9ca3af' : '#fff'} />
              </TouchableOpacity>
            </View>
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#2563eb' }}>${totalPrice}</Text>
              <Text style={{ color: '#6b7280', fontSize: 16 }}>Total Price</Text>
            </View>
            <View style={{ alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ color: availableSeats > 0 ? '#16a34a' : '#dc2626', fontWeight: 'bold', fontSize: 16 }}>{availableSeats} seats remaining</Text>
            </View>
            <TouchableOpacity
              onPress={handleBook}
              disabled={selectedSeats > availableSeats || availableSeats <= 0 || booking || refreshing}
              style={{ backgroundColor: selectedSeats > availableSeats || availableSeats <= 0 || booking || refreshing ? '#e5e7eb' : '#2563eb', borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 8 }}
            >
              <Text style={{ color: selectedSeats > availableSeats || availableSeats <= 0 || booking || refreshing ? '#9ca3af' : '#fff', fontWeight: 'bold', fontSize: 18 }}>
                {booking ? 'Booking...' : `Book ${selectedSeats} ${selectedSeats === 1 ? 'Seat' : 'Seats'} & Pay $${totalPrice}`}
              </Text>
            </TouchableOpacity>
            {availableSeats <= 0 && (
              <Text style={{ color: '#dc2626', marginTop: 8, fontWeight: 'bold' }}>No seats available for this trip.</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}