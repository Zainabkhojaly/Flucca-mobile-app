import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { tripApi } from '@/services/api';
import { Trip } from '@/types/api';
import { TripCard } from '@/components/trip/TripCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Card } from '@/components/ui/Card';
import { Search, Filter } from 'lucide-react-native';

export default function DiscoverScreen() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      setIsLoading(true);
      // Load all available trips (shared trips)
      const data = await tripApi.getTrips({ 
        status: 'Started',
        type: 'public'
      });
      setTrips(data);
    } catch (error) {
      console.error('Error loading trips:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTrips();
    setRefreshing(false);
  };

  const handleTripPress = (trip: Trip) => {
    router.push(`/(passenger)/trip-details?tripId=${trip.id || trip._id}`);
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
        <Text style={styles.title}>Discover Trips</Text>
        <Text style={styles.subtitle}>Find your next water adventure</Text>
      </View>

      {/* Search and Filter Section */}
      <View style={styles.searchSection}>
        <Card style={styles.searchCard}>
          <View style={styles.searchBar}>
            <Search size={20} color="#6B7280" />
            <Text style={styles.searchText}>Search destinations...</Text>
          </View>
        </Card>

        <Card style={styles.filterCard}>
          <Filter size={20} color="#006994" />
        </Card>
      </View>

      {/* Trips List */}
      <View style={styles.tripsSection}>
        <Text style={styles.sectionTitle}>Available Trips</Text>
        
        {trips.length === 0 ? (
          <Card>
            <Text style={styles.emptyText}>
              No trips available at the moment. Check back later!
            </Text>
          </Card>
        ) : (
          trips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onPress={() => handleTripPress(trip)}
              showDriverInfo={true}
            />
          ))
        )}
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
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 24,
    gap: 12,
  },
  searchCard: {
    flex: 1,
    margin: 0,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  searchText: {
    fontSize: 16,
    color: '#6B7280',
    marginLeft: 12,
  },
  filterCard: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 0,
  },
  tripsSection: {
    paddingHorizontal: 24,
    paddingBottom: 24,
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
  },
});