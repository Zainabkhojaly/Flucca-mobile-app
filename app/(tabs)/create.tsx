import React, { useLayoutEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router, useNavigation } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Ship, Users, MapPin, Calendar } from 'lucide-react-native';

export default function CreateScreen() {
  const { user } = useAuth();
  const isDriver = user?.role === 'driver';
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions?.({ headerShown: false });
  }, [navigation]);

  const handlePrivateTrip = () => {
    router.push('/(passenger)');
  };

  const handleSharedTrip = () => {
    router.push('/(passenger)/(tabs)/discover');
  };

  const handleCreateTrip = () => {
    router.push('/(driver)/create');
  };

  const handleManageTrips = () => {
    router.push('/(driver)/create');
  };

  const handleTripCalendar = () => {
    // Navigate to a calendar view or dashboard
    router.push('/(driver)/create');
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
        <View style={styles.heroHeader}>
          <Text style={styles.heroTitle}>{isDriver ? 'Trip Management' : 'Book a Trip'}</Text>
          <Text style={styles.heroSubtitle}>{isDriver ? 'Create and manage your boat trips' : 'Choose your adventure type'}</Text>
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={isDriver ? styles.driverContent : styles.passengerContent} showsVerticalScrollIndicator={false}>
          {isDriver ? (
            <View style={styles.actionsContainer}>
              <TouchableOpacity onPress={handleCreateTrip} activeOpacity={0.8}>
                <Card style={styles.transparentCard}>
                  <Ship size={40} color="#2563eb" />
                  <Text style={styles.actionTitle}>Create New Trip</Text>
                  <Text style={styles.actionDescription}>
                    Set up a new boat trip for passengers
                  </Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleManageTrips} activeOpacity={0.8}>
                <Card style={styles.transparentCard}>
                  <MapPin size={40} color="#2563eb" />
                  <Text style={styles.actionTitle}>Manage Trips</Text>
                  <Text style={styles.actionDescription}>
                    View and edit your existing trips
                  </Text>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleTripCalendar} activeOpacity={0.8}>
                <Card style={styles.transparentCard}>
                  <Calendar size={40} color="#2563eb" />
                  <Text style={styles.actionTitle}>Trip Calendar</Text>
                  <Text style={styles.actionDescription}>
                    View your trip schedule
                  </Text>
                </Card>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.optionsContainer}>
              <TouchableOpacity onPress={handlePrivateTrip} activeOpacity={0.8}>
                <Card style={styles.transparentCard}>
                  <Ship size={48} color="#2563eb" />
                  <Text style={styles.optionTitle}>Private Trip</Text>
                  <Text style={styles.optionDescription}>
                    Book an exclusive boat trip just for you and your group
                  </Text>
                  <View style={styles.features}>
                    <Text style={styles.feature}>• Exclusive boat charter</Text>
                    <Text style={styles.feature}>• Customizable itinerary</Text>
                    <Text style={styles.feature}>• Direct negotiation with captain</Text>
                  </View>
                </Card>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleSharedTrip} activeOpacity={0.8}>
                <Card style={styles.transparentCard}>
                  <Users size={48} color="#2563eb" />
                  <Text style={styles.optionTitle}>Shared Trip</Text>
                  <Text style={styles.optionDescription}>
                    Join other travelers on scheduled boat trips
                  </Text>
                  <View style={styles.features}>
                    <Text style={styles.feature}>• Meet fellow travelers</Text>
                    <Text style={styles.feature}>• Fixed affordable prices</Text>
                    <Text style={styles.feature}>• Instant booking</Text>
                  </View>
                </Card>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  // تمت إزالة صورة الخلفية نهائياً
  heroHeader: {
    backgroundColor: 'rgba(37,99,235,0.88)',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#2563eb',
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 340,
  },
  scroll: {
    flex: 1,
  },
  driverContent: {
    paddingHorizontal: 24,
    gap: 16,
    paddingBottom: 40,
  },
  passengerContent: {
    paddingHorizontal: 24,
    gap: 20,
    paddingBottom: 40,
  },
  transparentCard: {
    backgroundColor: 'rgba(37,99,235,0.15)', // أزرق شفاف أوضح
    borderRadius: 24,
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(37,99,235,0.22)', // حدود أزرق فاتح أوضح
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  // باقي الستايلات كما هي
  optionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  optionDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 24,
  },
  features: {
    alignSelf: 'stretch',
  },
  feature: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  actionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  actionDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  actionsContainer: {
    paddingHorizontal: 24,
    gap: 16,
  },
  optionsContainer: {
    paddingHorizontal: 24,
    gap: 20,
  },
});