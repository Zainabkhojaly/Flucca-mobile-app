import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

export default function ProfilePassenger() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Passenger Profile</Text>
      <Text style={styles.label}>Name: <Text style={styles.value}>{user?.name}</Text></Text>
      <Text style={styles.label}>Email: <Text style={styles.value}>{user?.email}</Text></Text>
      <Text style={styles.label}>Phone: <Text style={styles.value}>{user?.phone || '-'}</Text></Text>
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
    fontFamily: 'Inter-Bold',
  },
  label: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Inter-Regular',
  },
  value: {
    color: '#1F2937',
    fontWeight: '600',
  },
}); 