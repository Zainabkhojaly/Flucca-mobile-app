import { Tabs } from 'expo-router';
import { Chrome as Home, Search, Plus, User, Anchor } from 'lucide-react-native';

export default function PassengerTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#fff',
        tabBarStyle: {
          backgroundColor: 'rgba(37,99,235,0.88)',
          height: 90,
          paddingBottom: 20,
          paddingTop: 10,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          overflow: 'hidden',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: ({ size, color }) => (<Home size={size} color={color} />) }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: ({ size, color }) => (<Search size={size} color={color} />) }} />
      <Tabs.Screen name="create" options={{ title: 'Bookings', tabBarIcon: ({ size, color }) => (<Plus size={size} color={color} />) }} />
      <Tabs.Screen name="offers" options={{ title: 'Offers', tabBarIcon: ({ size, color }) => (<Anchor size={size} color={color} />) }} />
      <Tabs.Screen name="profile-passenger" options={{ title: 'Profile', tabBarIcon: ({ size, color }) => (<User size={size} color={color} />) }} />
    </Tabs>
  );
}

