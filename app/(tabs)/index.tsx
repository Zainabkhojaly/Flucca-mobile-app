import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { tripApi, bookingApi } from '@/services/api';
import { Trip, Booking } from '@/types/api';
import { TripCard } from '@/components/trip/TripCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Card } from '@/components/ui/Card';
import { MapPin, Calendar, DollarSign } from 'lucide-react-native';

export default function HomeScreen() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isDriver = user?.role?.toLowerCase() === 'driver';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      if (isDriver) {
        // Load driver's trips and bookings
        const [tripsData, bookingsData] = await Promise.all([
          tripApi.getMyTrips(),
          bookingApi.getDriverBookings(),
        ]);
        setTrips(tripsData);
        setBookings(bookingsData);
      } else {
        // Load passenger's bookings
        const bookingsData = await bookingApi.getMyBookings();
        setBookings(bookingsData);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Welcome back, {user?.name}!
        </Text>
        <Text style={styles.subtitle}>
          {isDriver ? 'Manage your trips and bookings' : 'Your upcoming adventures'}
        </Text>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <MapPin size={24} color="#006994" />
          <Text style={styles.statNumber}>
            {isDriver ? (trips || []).length : (bookings || []).length}
          </Text>
          <Text style={styles.statLabel}>
            {isDriver ? 'Active Trips' : 'Bookings'}
          </Text>
        </Card>

        <Card style={styles.statCard}>
          <Calendar size={24} color="#10B981" />
          <Text style={styles.statNumber}>
            {isDriver ? (bookings || []).length : (bookings || []).filter(b => b.status === 'confirmed').length}
          </Text>
          <Text style={styles.statLabel}>
            {isDriver ? 'Passengers' : 'Confirmed'}
          </Text>
        </Card>

        <Card style={styles.statCard}>
          <DollarSign size={24} color="#FF6B6B" />
          <Text style={styles.statNumber}>
            ${isDriver ? (trips || []).reduce((sum, trip) => sum + trip.price, 0) : (bookings || []).reduce((sum, booking) => sum + ((booking.trip && booking.trip.price) || 0), 0)}
          </Text>
          <Text style={styles.statLabel}>
            {isDriver ? 'Earnings' : 'Total'}
          </Text>
        </Card>
      </View>

      {/* Driver Dashboard */}
      {isDriver && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Trips</Text>
          {(trips || []).length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No trips yet. Create your first trip!</Text>
            </Card>
          ) : (
            (trips || []).map((trip) => (
              <TripCard
                key={trip.id}
                trip={trip}
                onPress={() => {}}
                showDriverInfo={false}
              />
            ))
          )}
        </View>
      )}

      {/* Passenger Dashboard */}
      {!isDriver && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Bookings</Text>
          {(bookings || []).length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No bookings yet. Discover amazing trips!</Text>
            </Card>
          ) : (
            (bookings || []).map((booking) => (
              booking.trip && (
                <TripCard
                  key={booking.id}
                  trip={booking.trip}
                  onPress={() => {}}
                  showDriverInfo={true}
                />
              )
            ))
          )}
        </View>
      )}
    </ScrollView>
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
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    margin: 0,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 8,
    fontFamily: 'Inter-Bold',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
    fontFamily: 'Inter-Regular',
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
    fontFamily: 'Inter-SemiBold',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
});