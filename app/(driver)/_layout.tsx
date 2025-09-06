import { Tabs } from 'expo-router';
import { Ship, Plus, User, Home } from 'lucide-react-native';

export default function DriverTabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#fff',
        tabBarStyle: {
          backgroundColor: '#006994',
          borderTopWidth: 0,
          height: 90,
          paddingBottom: 20,
          paddingTop: 10,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          position: 'absolute',
          left: 0,
          right: 0,
        },
      }}
    >
      <Tabs.Screen name="driver-dashboard" options={{ title: 'Dashboard', tabBarIcon: ({ size, color }) => (<Home size={size} color={color} />) }} />
      <Tabs.Screen name="create" options={{ title: 'My Trips', tabBarIcon: ({ size, color }) => (<Ship size={size} color={color} />) }} />
      <Tabs.Screen name="create-trip" options={{ title: 'Create', tabBarIcon: ({ size, color }) => (<Plus size={size} color={color} />) }} />
      <Tabs.Screen name="profile-driver" options={{ title: 'Profile', tabBarIcon: ({ size, color }) => (<User size={size} color={color} />) }} />
    </Tabs>
  );
} 