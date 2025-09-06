import React from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function IndexScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated && user) {
    if (user.role.toLowerCase() === 'passenger') {
      return <Redirect href="/(passenger)" />;
    }
    if (user.role.toLowerCase() === 'driver') {
      return <Redirect href="/driver-dashboard" />;
    }
    // fallback: go to main tabs
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/auth/welcome" />;
}