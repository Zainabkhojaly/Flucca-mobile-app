import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, Button, ActivityIndicator, Image, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { tripApi } from '@/services/api';
import { API_BASE_URL } from '@/services/api';
import { Trip } from '@/types/api';
import { Ionicons, Feather } from '@expo/vector-icons';

const FILTERS = [
  { id: 'all', label: 'All Trips' },
  { id: 'morning', label: 'Morning' },
  { id: 'afternoon', label: 'Afternoon' },
  { id: 'evening', label: 'Evening' },
];

function getTimeCategory(time: string) {
  const hour = parseInt(time.split(':')[0]);
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

function getTimeCategoryColor(category: string) {
  switch (category) {
    case 'morning': return { backgroundColor: '#fef9c3', color: '#a16207' };
    case 'afternoon': return { backgroundColor: '#ffedd5', color: '#c2410c' };
    case 'evening': return { backgroundColor: '#ede9fe', color: '#6d28d9' };
    default: return { backgroundColor: '#f3f4f6', color: '#374151' };
  }
}

export default function DiscoverSharedTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    const loadTrips = async () => {
      try {
        const tripsData = await tripApi.getTrips({ type: 'public' });
        setTrips(tripsData);
      } catch (error) {
        setTrips([]);
      } finally {
        setLoading(false);
      }
    };
    loadTrips();
  }, []);

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const matchesSearch =
        trip.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trip.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (trip.captainUser?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      if (selectedFilter === 'all') return matchesSearch;
      const tripHour = parseInt(trip.time.split(':')[0]);
      switch (selectedFilter) {
        case 'morning': return matchesSearch && tripHour >= 6 && tripHour < 12;
        case 'afternoon': return matchesSearch && tripHour >= 12 && tripHour < 17;
        case 'evening': return matchesSearch && (tripHour >= 17 || tripHour < 6);
        default: return matchesSearch;
      }
    });
  }, [searchTerm, selectedFilter, trips]);

  if (loading) return <ActivityIndicator size="large" color="#006994" style={{ marginTop: 32 }} />;

  // Quick stats
  const avgPrice = filteredTrips.length > 0 ? Math.round(filteredTrips.reduce((sum, t) => sum + t.price, 0) / filteredTrips.length) : 0;
  const bestRating = filteredTrips.length > 0 ? Math.max(...filteredTrips.map(t => t.rating || 0)) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f6fa' }}>
      {/* Custom Blue Header */}
      <View style={{ backgroundColor: '#2563eb', paddingTop: 48, paddingBottom: 24, alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24, marginBottom: 8 }}>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold', letterSpacing: 0.5 }}>Shared Voyage</Text>
        <Text style={{ color: '#e0e7ef', fontSize: 15, marginTop: 4 }}>Plan your perfect maritime experience</Text>
      </View>
      {/* Search and Filter Section */}
      <View style={{ padding: 16, backgroundColor: '#f0f6fa' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, paddingHorizontal: 12, marginBottom: 12, elevation: 1 }}>
          <Ionicons name="search" size={20} color="#9ca3af" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search destinations, captains, or routes..."
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={{ flex: 1, height: 44, fontSize: 16 }}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {FILTERS.map(filter => (
            <TouchableOpacity
              key={filter.id}
              onPress={() => setSelectedFilter(filter.id)}
              style={{
                backgroundColor: selectedFilter === filter.id ? '#2563eb' : '#fff',
                paddingHorizontal: 18,
                paddingVertical: 8,
                borderRadius: 16,
                marginRight: 10,
                borderWidth: 1,
                borderColor: selectedFilter === filter.id ? '#2563eb' : '#e5e7eb',
                shadowColor: selectedFilter === filter.id ? '#2563eb' : undefined,
                shadowOpacity: selectedFilter === filter.id ? 0.12 : 0,
                shadowRadius: 4,
              }}
            >
              <Text style={{ color: selectedFilter === filter.id ? '#fff' : '#2563eb', fontWeight: 'bold', fontSize: 15 }}>{filter.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <Text style={{ color: '#64748b', fontSize: 15, marginTop: 2, marginBottom: 4 }}>
          {filteredTrips.length} voyage{filteredTrips.length !== 1 ? 's' : ''} available
        </Text>
      </View>
      {/* Trips List */}
      <FlatList
        data={filteredTrips}
        keyExtractor={item => item.id || item._id || String(item)}
        contentContainerStyle={{ padding: 16, paddingTop: 0 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 48 }}>
            <Ionicons name="search" size={48} color="#cbd5e1" />
            <Text style={{ color: '#64748b', fontSize: 18, marginTop: 12 }}>No voyages found</Text>
            <Text style={{ color: '#94a3b8', fontSize: 15, marginTop: 4 }}>Try adjusting your search or filters</Text>
          </View>
        }
        renderItem={({ item }) => {
          const timeCategory = getTimeCategory(item.time);
          const timeCatColor = getTimeCategoryColor(timeCategory);
          return (
            <TouchableOpacity
              onPress={() => router.push({ pathname: '/(passenger)/trip-details', params: { tripId: item.id || item._id } })}
              style={{ marginBottom: 20, backgroundColor: '#fff', borderRadius: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, overflow: 'hidden' }}
              activeOpacity={0.92}
            >
              {item.captainUser?.boatImage && (
                <Image
                  source={{ uri: item.captainUser.boatImage.startsWith('http') ? item.captainUser.boatImage : `${API_BASE_URL}${item.captainUser.boatImage}` }}
                  style={{ width: '100%', height: 140, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
                  resizeMode="cover"
                />
              )}
              <View style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#2563eb', marginBottom: 2 }}>{item.from} → {item.to}</Text>
                    <Text style={{ color: '#64748b', fontSize: 15 }}>{item.date} • {item.time}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: 'bold', fontSize: 22, color: '#2563eb' }}>${item.price}</Text>
                    <Text style={{ color: '#64748b', fontSize: 13 }}>per person</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Ionicons name="person" size={18} color="#64748b" style={{ marginRight: 4 }} />
                  <Text style={{ color: '#2563eb', fontWeight: 'bold', fontSize: 15 }}>{item.captainUser?.name || 'Captain'}</Text>
                  <Text style={{ color: '#64748b', fontSize: 13, marginLeft: 8 }}>{item.captainUser?.boatType ? `• ${item.captainUser.boatType}` : ''}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Ionicons name="star" size={16} color="#facc15" style={{ marginRight: 2 }} />
                  <Text style={{ color: '#facc15', fontWeight: 'bold', fontSize: 15 }}>{item.rating || '--'}</Text>
                  <Text style={{ color: '#64748b', fontSize: 13, marginLeft: 8 }}>{item.seats} seats</Text>
                  <Text style={{ color: '#64748b', fontSize: 13, marginLeft: 8 }}>{item.passengers?.length || 0} booked</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ backgroundColor: timeCatColor.backgroundColor, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginRight: 8 }}>
                    <Text style={{ color: timeCatColor.color, fontWeight: 'bold', fontSize: 13 }}>{timeCategory.charAt(0).toUpperCase() + timeCategory.slice(1)}</Text>
                  </View>
                  {item.description ? (
                    <Text numberOfLines={1} style={{ color: '#64748b', fontSize: 13, flex: 1 }}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListFooterComponent={filteredTrips.length > 0 ? (
          <View style={{ marginTop: 12, backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb' }}>
            <Text style={{ color: '#64748b', fontSize: 15 }}>Average price: <Text style={{ color: '#2563eb', fontWeight: 'bold' }}>${avgPrice}</Text>   |   Best rated: <Text style={{ color: '#facc15', fontWeight: 'bold' }}>{bestRating} ⭐</Text></Text>
          </View>
        ) : null}
      />
    </View>
  );
}
