import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, FlatList, StyleSheet, SafeAreaView } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { tripApi, bookingApi, ratingApi } from '@/services/api';
import { Card } from '@/components/ui/Card';
import { Ship, Users, Star, ClipboardList, Home, Play, Check, Lock, AlertTriangle } from 'lucide-react-native';
import { Button } from '@/components/ui/Button';
import { router } from 'expo-router';

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  color: { bg: string; iconBg: string };
}
function StatCard({ icon, title, value, color }: StatCardProps) {
  return (
    <View style={[styles.statCard, { backgroundColor: color.bg }]}>
      <View style={[styles.statIcon, { backgroundColor: color.iconBg }]}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

interface Trip {
  id?: string;
  _id?: string;
  from: string;
  to: string;
  date: string;
  time: string;
  price?: number;
  status: string;
  closed?: boolean;
  type?: string;
  passengers?: (string | { _id?: string; id?: string })[];
  rating?: number;
  review?: string;
}
interface SectionCardProps {
  title: string;
  icon: React.ReactNode;
  items: Trip[];
  emptyMsg: string;
  ratings: any[];
  onUpdateTripStatus: (tripId: string, newStatus: 'Started' | 'Completed' | 'Closed' | 'Not Started') => void;
}
function formatDate(dateStr: string) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
}
function formatTime(timeStr: string) {
  if (!timeStr) return '';
  return timeStr.length <= 5 ? timeStr : new Date(timeStr).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}
function SectionCard({ title, icon, items, emptyMsg, ratings, onUpdateTripStatus }: SectionCardProps) {
  return (
    <Card style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        {icon}
        <Text style={{ fontWeight: 'bold', fontSize: 18, marginLeft: 8 }}>{title}</Text>
      </View>
      {items.length === 0 ? (
        <Text style={{ color: '#6B7280' }}>{emptyMsg}</Text>
      ) : (
        items.map((trip) => {
          let passengerId = null;
          if (trip.passengers && trip.passengers.length > 0) {
            const firstPassenger = trip.passengers[0];
            if (typeof firstPassenger === 'string') passengerId = firstPassenger;
            else if (firstPassenger && (firstPassenger._id || firstPassenger.id)) passengerId = firstPassenger._id || firstPassenger.id;
          }
          const tripKey = trip.id || trip._id || (trip.from + trip.to + trip.date);
          // Find the rating for this trip
          const tripRating = ratings.find(r => r.trip === (trip.id || trip._id));
          // Status badge color
          let statusColor = '#64748b';
          if (trip.status === 'Not Started') statusColor = '#f59e42';
          else if (trip.status === 'Started') statusColor = '#2563eb';
          else if (trip.status === 'Completed') statusColor = '#22c55e';
          else if (trip.status === 'Closed') statusColor = '#888';
          return (
            <View key={tripKey} style={{ backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 }}>
              {/* Route */}
              <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#006994', marginBottom: 4 }}>{trip.from} → {trip.to}</Text>
              {/* Date & Time Row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Text style={{ color: '#64748b', marginRight: 16 }}>Date: {formatDate(trip.date)}</Text>
                <Text style={{ color: '#64748b' }}>Time: {formatTime(trip.time)}</Text>
              </View>
              {/* Status Badge */}
              <View style={{ alignSelf: 'flex-start', backgroundColor: statusColor, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 2, marginBottom: 8 }}>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 13 }}>{trip.status}{trip.closed ? ' (Closed)' : ''}</Text>
              </View>
              {/* Stepper */}
              <TripStepper status={trip.status} closed={trip.closed} />
              {/* Rating */}
              {tripRating && (
                <View style={{
                  backgroundColor: '#F8FAFC',
                  borderRadius: 10,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  alignSelf: 'flex-start',
                  minWidth: 120,
                  marginTop: 10,
                  marginBottom: 4,
                }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 2 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={18}
                        color={Number(tripRating.rating) >= star ? '#facc15' : '#e5e7eb'}
                        fill={Number(tripRating.rating) >= star ? '#facc15' : 'none'}
                      />
                    ))}
                  </View>
                  {tripRating.review || tripRating.comment ? (
                    <Text style={{ color: '#64748b', fontSize: 13, fontStyle: 'italic', marginTop: 2 }}>
                      {tripRating.review || tripRating.comment}
                    </Text>
                  ) : null}
                </View>
              )}
              {/* Action Buttons Row */}
              <View style={{ flexDirection: 'row', marginTop: 12, gap: 8 }}>
                {passengerId && (
                  // Log for debugging
                  console.log('Navigating to chat with passengerId:', passengerId, 'tripId:', trip.id || trip._id || ''),
                  <Button
                    title="Chat"
                    onPress={() => router.push({
                      pathname: '/chat/[tripId]/[passengerId]',
                      params: { tripId: trip.id || trip._id || '', passengerId: passengerId || '' }
                    })}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                )}
                {trip.status === 'Not Started' && !trip.closed && (
                  <Button
                    title="Start Trip"
                    onPress={() => onUpdateTripStatus(String(trip.id || trip._id), 'Started')}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                )}
                {trip.status === 'Started' && !trip.closed && (
                  <Button
                    title="Mark as Completed"
                    onPress={() => onUpdateTripStatus(String(trip.id || trip._id), 'Completed')}
                    style={{ flex: 1, marginRight: 8 }}
                  />
                )}
                {trip.status === 'Completed' && !trip.closed && (
                  <Button
                    title="Close Trip"
                    onPress={() => onUpdateTripStatus(String(trip.id || trip._id), 'Closed')}
                    style={{ flex: 1 }}
                  />
                )}
              </View>
            </View>
          );
        })
      )}
    </Card>
  );
}
function TripStepper({ status, closed }: { status: string; closed?: boolean }) {
  const stages = ['Started', 'Completed', 'Closed'];
  const currentIdx = closed ? 2 : stages.indexOf(status || 'Started');
  const icons = [<Play size={16} />, <Check size={16} />, <Lock size={16} />];
  const colors = ['#006994', '#22c55e', '#888'];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
      {stages.map((stage, idx) => (
        <React.Fragment key={stage}>
          <View style={{ alignItems: 'center' }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: idx <= currentIdx ? colors[idx] : '#E0E0E0', alignItems: 'center', justifyContent: 'center' }}>
              {icons[idx]}
            </View>
            <Text style={{ fontSize: 10, color: idx <= currentIdx ? '#222' : '#aaa', marginTop: 2 }}>{stage}</Text>
          </View>
          {idx < 2 && <View style={{ width: 24, height: 2, backgroundColor: currentIdx > idx ? '#006994' : '#E0E0E0', marginHorizontal: 2 }} />}
        </React.Fragment>
      ))}
    </View>
  );
}

export default function DriverDashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [joinRequests, setJoinRequests] = useState<any[]>([]);
  const [ratings, setRatings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Optimistic trip status update handler
  const handleUpdateTripStatus = async (tripId: string, newStatus: 'Started' | 'Completed' | 'Closed' | 'Not Started') => {
    setTrips(prevTrips => {
      return prevTrips.map(trip => {
        if (String(trip.id || trip._id) === tripId) {
          // For 'Closed', also set closed: true
          if (newStatus === 'Closed') {
            return { ...trip, status: newStatus, closed: true };
          }
          return { ...trip, status: newStatus };
        }
        return trip;
      });
    });
    try {
      await tripApi.updateTripStatus(tripId, newStatus);
    } catch (e) {
      // Revert the change on error
      setTrips(prevTrips => prevTrips.map(trip => {
        if (String(trip.id || trip._id) === tripId) {
          // Try to revert to previous status
          let prevStatus = trip.status;
          if (newStatus === 'Started') prevStatus = 'Not Started';
          else if (newStatus === 'Completed') prevStatus = 'Started';
          else if (newStatus === 'Closed') prevStatus = 'Completed';
          return { ...trip, status: prevStatus, closed: newStatus === 'Closed' ? false : trip.closed };
        }
        return trip;
      }));
      alert('Failed to update trip status. Please try again.');
    }
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    async function fetchData(showLoading = false) {
      if (showLoading) setLoading(true);
      setError(null);
      try {
        const [tripsData, requestsData, ratingsData] = await Promise.all([
          tripApi.getMyTrips(),
          bookingApi.getDriverBookings(),
          ratingApi.getCaptainRatings(String(user?.id || user?._id)),
        ]);
        console.log('API Response - Trips:', tripsData);
        console.log('API Response - Bookings:', requestsData);
        console.log('API Response - Ratings:', ratingsData);
        setTrips(tripsData);
        setJoinRequests(requestsData);
        setRatings(ratingsData);
      } catch (err) {
        setError('Failed to load dashboard data');
      }
      if (showLoading) setLoading(false);
    }
    fetchData(true); // Initial load shows spinner
    interval = setInterval(() => fetchData(false), 10000); // Background update, no spinner
    return () => clearInterval(interval);
  }, [user]);

  // Calculate statistics from completed/closed trips and confirmed bookings
  // This ensures we only count actual completed trips and confirmed passenger bookings
  const completedTrips = trips.filter(trip => trip.status === 'Completed' || trip.status === 'Closed');
  const confirmedBookings = joinRequests.filter(booking => 
    booking.status === 'Confirmed' || 
    booking.status === 'confirmed' || 
    booking.status === 'Completed' || 
    booking.status === 'completed'
  );
  const totalTrips = completedTrips.length;
  
  // Debug logging
  console.log('Trips:', trips.length);
  console.log('Completed trips:', completedTrips.length);
  console.log('Join requests:', joinRequests.length);
  console.log('Confirmed bookings:', confirmedBookings.length);
  console.log('Sample booking:', confirmedBookings[0]);
  console.log('All join requests statuses:', joinRequests.map(b => ({ 
    id: b.id, 
    status: b.status, 
    seats: b.seats, 
    trip: b.trip,
    tripId: b.tripId,
    hasTripPrice: !!b.trip?.price
  })));
  
  // Calculate earnings from confirmed bookings first
  let totalEarnings = confirmedBookings.reduce((sum, booking) => {
    const seats = Number(booking.seats || 0);
    let tripPrice = Number(booking.trip?.price || 0);
    
    // If trip is not populated, try to find it in trips array
    if (!tripPrice) {
      let tripId = booking.tripId;
      if (!tripId && booking.trip && typeof booking.trip === 'string') {
        tripId = booking.trip;
      }
      if (tripId) {
        const trip = trips.find(t => t.id === tripId || t._id === tripId);
        tripPrice = Number(trip?.price || 0);
      }
    }
    
    console.log('Confirmed booking earnings calc:', { seats, tripPrice, booking });
    return sum + (seats * tripPrice);
  }, 0);
  
  // Fallback: if no earnings from confirmed bookings, calculate from completed trips
  if (totalEarnings === 0 && completedTrips.length > 0) {
    totalEarnings = completedTrips.reduce((sum, trip) => {
      const passengerCount = trip.passengers ? trip.passengers.length : 0;
      return sum + (Number(trip.price || 0) * passengerCount);
    }, 0);
    console.log('Fallback earnings from completed trips:', totalEarnings);
  }
  
  // Calculate total passengers from confirmed bookings first
  let totalPassengers = confirmedBookings.reduce((sum, booking) => {
    return sum + Number(booking.seats || 0);
  }, 0);
  
  // Fallback: if no passengers from confirmed bookings, calculate from completed trips
  if (totalPassengers === 0 && completedTrips.length > 0) {
    totalPassengers = completedTrips.reduce((sum, trip) => {
      return sum + (trip.passengers ? trip.passengers.length : 0);
    }, 0);
    console.log('Fallback passengers from completed trips:', totalPassengers);
  }
  
  // Calculate average rating from ratings
  const ratingsArr = ratings.map(r => Number(r.rating || 0));
  const avgRating = ratingsArr.length ? (ratingsArr.reduce((sum, val) => sum + val, 0) / ratingsArr.length).toFixed(1) : 0;
  
  // Final debug logging
  console.log('Final Statistics:', {
    totalTrips,
    totalPassengers,
    totalEarnings,
    avgRating,
    completedTripsCount: completedTrips.length,
    confirmedBookingsCount: confirmedBookings.length
  });

  const pendingRequests = joinRequests.filter((r) => r.status === 'Pending').length;
  const upcomingTrips = trips.filter((t) => new Date(t.date) > new Date()).length;

  const lastPrivateTrips = [...trips].filter((t) => t.type === 'private').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);
  const lastSharedTrips = [...trips].filter((t) => t.type === 'public').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);
  const lastRequests = [...joinRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#006994" /><Text style={styles.loadingText}>جاري تحميل الداشبورد...</Text></View>;
  if (error) return <View style={styles.center}><Text style={{ color: 'red' }}>{error}</Text></View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Custom Header */}
      <View style={{
        backgroundColor: '#006994',
        borderBottomLeftRadius: 18,
        borderBottomRightRadius: 18,
        paddingTop: 60, // increased for bigger header
        paddingBottom: 36,
        paddingHorizontal: 16,
        alignItems: 'center',
        marginBottom: 18,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 2,
      }}>
        <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 32, textAlign: 'center', letterSpacing: 0.5 }}>
          Driver dashboard
        </Text>
        <Text style={{ color: '#e0e0e0', fontSize: 14, textAlign: 'center', marginTop: 6 }}>
          Welcome to your dashboard.
        </Text>
      </View>
      {/* End Custom Header */}
      <SafeAreaView style={{ padding: 16, paddingBottom: 110 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#006994' }}>Welcome back, {user?.name?.split(' ')[0] || 'Captain'} 👋</Text>
        <Text style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>Here’s a summary of your activity</Text>
 
        <FlatList
          data={[
            { icon: <Ship color="#fff" size={24} />, title: 'Total Trips', value: totalTrips, color: { bg: '#006994', iconBg: '#1976d2' } },
            { icon: <Users color="#fff" size={24} />, title: 'Passengers', value: totalPassengers, color: { bg: '#6366F1', iconBg: '#818CF8' } },
            { icon: <Star color="#fff" size={24} />, title: 'Avg. Rating', value: avgRating, color: { bg: '#F59E42', iconBg: '#FBBF24' } },
            { icon: <Home color="#fff" size={24} />, title: 'Earnings', value: `${totalEarnings} EGP`, color: { bg: '#22c55e', iconBg: '#4ade80' } },
          ]}
          renderItem={({ item }) => <StatCard {...item} />}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ marginVertical: 12 }}
          keyExtractor={(item) => item.title}
        />

        {/* Show last private trips with status buttons */}
        <SectionCard
          title="Private Trips"
          icon={<Lock size={20} color="#2563eb" />}
          items={lastPrivateTrips}
          emptyMsg="No private trips yet."
          ratings={ratings}
          onUpdateTripStatus={handleUpdateTripStatus}
        />
        {/* Show last shared trips with status buttons */}
        <SectionCard
          title="Shared Trips"
          icon={<Users size={20} color="#2563eb" />}
          items={lastSharedTrips}
          emptyMsg="No shared trips yet."
          ratings={ratings}
          onUpdateTripStatus={handleUpdateTripStatus}
        />

        <Card style={{ marginBottom: 120 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Users color="#006994" size={18} />
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginLeft: 8 }}>Latest Join Requests</Text>
          </View>
          {lastRequests.length === 0 ? (
            <Text style={{ color: '#6B7280' }}>No join requests yet.</Text>
          ) : (
            lastRequests.map((req) => (
              <View key={req.id || req._id} style={{ marginBottom: 8 }}>
                <Text style={{ fontWeight: 'bold', color: '#006994' }}>{req.passenger?.name || req.passenger?.email}</Text>
                <Text>Trip: {req.trip?.from} → {req.trip?.to}</Text>
                <Text>Seats: {req.seats}</Text>
                <Text>Status: {req.status}</Text>
              </View>
            ))
          )}
        </Card>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, color: '#6B7280' },
  statCard: {
    width: 140,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  tripCard: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  tripTitle: {
    fontWeight: 'bold',
    color: '#006994',
    fontSize: 16,
    marginBottom: 4,
  },
});