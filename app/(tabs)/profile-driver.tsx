import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

// Extend User type locally to include driver fields
interface DriverUser {
  name?: string;
  email?: string;
  phone?: string;
  boatType?: string;
  seats?: number;
  boatImage?: string;
}

export default function ProfileDriver() {
  const { user } = useAuth();
  const driver = user as DriverUser;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Captain Profile</Text>
      <Text style={styles.label}>Name: <Text style={styles.value}>{driver?.name || '-'}</Text></Text>
      <Text style={styles.label}>Email: <Text style={styles.value}>{driver?.email || '-'}</Text></Text>
      <Text style={styles.label}>Phone: <Text style={styles.value}>{driver?.phone || '-'}</Text></Text>
      <Text style={styles.label}>Boat Type: <Text style={styles.value}>{driver?.boatType || '-'}</Text></Text>
      <Text style={styles.label}>Seats: <Text style={styles.value}>{driver?.seats ?? '-'}</Text></Text>
      {driver?.boatImage && (
        <Image source={{ uri: driver.boatImage }} style={styles.boatImage} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 24,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
  },
  value: {
    color: '#1F2937',
    fontWeight: '600',
  },
  boatImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginTop: 16,
  },
}); 