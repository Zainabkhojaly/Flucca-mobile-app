import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MapPin, Clock, Users, DollarSign } from 'lucide-react-native';
import { Trip } from '@/types/api';
import { Card } from '@/components/ui/Card';
import { API_BASE_URL } from '@/services/api';

interface TripCardProps {
  trip: Trip;
  onPress: () => void;
  showDriverInfo?: boolean;
}

export const TripCard: React.FC<TripCardProps> = ({ 
  trip, 
  onPress, 
  showDriverInfo = true 
}) => {
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'active':
      case 'Started':
        return '#10B981';
      case 'completed':
      case 'Completed':
        return '#6B7280';
      case 'cancelled':
      case 'Closed':
        return '#EF4444';
      default:
        return '#6B7280';
    }
  };

  // Title: from → to or fallback
  const title = `${trip.from} → ${trip.to}` || 'Trip';
  const status = trip.status || '';
  const description = trip.description || '';
  const from = trip.from || '';
  const to = trip.to || '';
  const date = trip.date || '';
  const time = trip.time || '';
  const seats = typeof trip.seats === 'number' ? trip.seats : 0;
  const price = typeof trip.price === 'number' ? trip.price : 0;
  const passengersArr = Array.isArray(trip.passengers) ? trip.passengers : [];
  const currentPassengers = passengersArr.length;
  // Captain/driver info
  const driver: any = trip.captain;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Card>
        {/* Show captain's boat image if available */}
        {driver && typeof driver === 'object' && driver.boatImage && (
          <Image
            source={{ uri: driver.boatImage.startsWith('http') ? driver.boatImage : `${API_BASE_URL}${driver.boatImage}` }}
            style={{ width: '100%', height: 120, borderTopLeftRadius: 16, borderTopRightRadius: 16, marginBottom: 8 }}
            resizeMode="cover"
          />
        )}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}> 
            <Text style={styles.statusText}>{status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>{description}</Text>
        <View style={styles.locationContainer}>
          <MapPin size={16} color="#6B7280" />
          <Text style={styles.locationText}>{from} → {to}</Text>
        </View>
        <View style={styles.detailsContainer}>
          <View style={styles.detailItem}>
            <Clock size={16} color="#6B7280" />
            <Text style={styles.detailText}>{date} {time}</Text>
          </View>
          <View style={styles.detailItem}>
            <Users size={16} color="#6B7280" />
            <Text style={styles.detailText}>{currentPassengers}/{seats}</Text>
          </View>
          <View style={styles.detailItem}>
            <DollarSign size={16} color="#10B981" />
            <Text style={styles.priceText}>${price}</Text>
          </View>
        </View>
        {showDriverInfo && driver && typeof driver === 'object' && (
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>Captain: {driver.name || 'Unknown'}</Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    fontFamily: 'Inter-SemiBold',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: 'Inter-SemiBold',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    fontFamily: 'Inter-Regular',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
    fontFamily: 'Inter-Regular',
  },
  detailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
    fontFamily: 'Inter-Regular',
  },
  priceText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginLeft: 4,
    fontFamily: 'Inter-SemiBold',
  },
  driverInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  driverName: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Inter-Medium',
  },
});