import { Stack } from 'expo-router';

export default function PassengerLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="trip-details" options={{ headerShown: true, title: 'Trip Details' }} />
      <Stack.Screen name="offers" options={{ headerShown: true, title: 'Offers' }} />
      <Stack.Screen name="tracking" options={{ headerShown: false }} />
    </Stack>
  );
} 