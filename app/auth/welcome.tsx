import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Link } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Anchor } from 'lucide-react-native';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Anchor size={60} color="#006994" />
        <Text style={styles.title}>Welcome to Flucca</Text>
        <Text style={styles.subtitle}>Your maritime journey starts here</Text>
      </View>

      <View style={styles.heroSection}>
        <Image
          source={{ uri: 'https://images.pexels.com/photos/1001682/pexels-photo-1001682.jpeg?auto=compress&cs=tinysrgb&w=800' }}
          style={styles.heroImage}
        />
        <Text style={styles.heroText}>
          Connect with boat captains and discover amazing water adventures
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <Link href="/auth/login" asChild>
          <Button title="Login" onPress={() => {}} />
        </Link>
        <Link href="/auth/register" asChild>
          <Button title="Create Account" variant="outline" onPress={() => {}} />
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
    fontFamily: 'Inter-Regular',
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  heroImage: {
    width: '100%',
    height: 240,
    borderRadius: 20,
    marginBottom: 24,
  },
  heroText: {
    fontSize: 18,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 28,
    paddingHorizontal: 20,
    fontFamily: 'Inter-Regular',
  },
  buttonContainer: {
    gap: 16,
    marginBottom: 40,
  },
});