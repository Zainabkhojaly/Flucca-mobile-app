import React, { useState, useRef, useLayoutEffect } from 'react';
import { View, Text, TextInput, Button, Alert, ActivityIndicator, TouchableOpacity, ScrollView, FlatList, StyleSheet, Platform, StatusBar, Animated } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { tripApi } from '@/services/api';
import MapPicker from '../../../components/ui/MapPicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from 'expo-router';

const popularDestinations = [
  {
    name: 'Aswan Corniche',
    description: 'Beautiful Nile-side promenade',
    rating: 4.8,
  },
  {
    name: 'Botanical Island',
    description: 'Famous island with lush gardens',
    rating: 4.7,
  },
  {
    name: 'Philae Temple',
    description: 'Ancient temple on an island',
    rating: 4.9,
  },
  {
    name: 'Elephantine Island',
    description: 'Historic island in the Nile',
    rating: 4.6,
  },
  {
    name: 'Nubian Village',
    description: 'Colorful village on the Nile',
    rating: 4.8,
  },
  {
    name: 'Kitchener Island',
    description: 'Botanical gardens island',
    rating: 4.7,
  },
];

const proTips = [
  { title: 'Book Early', desc: 'Reserve 24 hours in advance for best availability and rates.' },
  { title: 'Weekend Rates', desc: 'Premium pricing during peak season weekends.' },
  { title: 'Weather Check', desc: 'Conditions may affect availability and routes.' },
  { title: 'Flexible Cancellation', desc: 'Free cancellation up to 24 hours before departure.' },
];

const HEADER_HEIGHT = Platform.OS === 'ios' ? 120 : 100;

export default function CreatePrivateTrip() {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions?.({ headerShown: false });
  }, [navigation]);

  const scrollY = useRef(new Animated.Value(0)).current;
  const [form, setForm] = useState({
    from: '',
    to: '',
    date: new Date(),
    time: '',
    seats: '1',
    description: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selecting, setSelecting] = useState<'from' | 'to'>('from'); // 'from' or 'to'
  const [showMap, setShowMap] = useState(false);
  const [mapCoords, setMapCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const handleChange = (field: keyof typeof form, value: string | Date) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleDateChange = (_event: unknown, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) handleChange('date', selectedDate);
  };

  const handleTimeChange = (_event: unknown, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const hours = selectedTime.getHours().toString().padStart(2, '0');
      const minutes = selectedTime.getMinutes().toString().padStart(2, '0');
      handleChange('time', `${hours}:${minutes}`);
    }
  };

  const handlePopularPick = (field: keyof typeof form, value: string) => {
    handleChange(field, value);
  };

  const handleSubmit = async () => {
    if (!form.from || !form.to || !form.date || !form.time || !form.seats) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      // Transform the form data to match backend expectations
      const tripData: any = {
        from: form.from,
        to: form.to,
        date: form.date,
        time: form.time,
        seats: Number(form.seats),
        description: form.description,
        type: 'private',
        price: 0, // Private trips start with 0 price, will be set by captain offers
      };

      // Add location data if available
      if (mapCoords) {
        tripData.location = {
          lat: mapCoords.latitude,
          lng: mapCoords.longitude
        };
      }

      const response = await tripApi.createTrip(tripData);
      console.log('Trip creation response:', response);
      const tripId = response.id || response._id;
      console.log('Extracted tripId:', tripId);
      
      if (tripId) {
        // Store the trip ID in AsyncStorage for the Offers tab
        await AsyncStorage.setItem('privateTripId', tripId);
        console.log('Stored privateTripId in AsyncStorage:', tripId);
        
        Alert.alert('Success', 'Private trip created! Captains will now send you offers.');
        router.replace({ pathname: '/(passenger)/offers', params: { tripId } });
      } else {
        Alert.alert('Error', 'Failed to get trip ID from response');
      }
    } catch (err: any) {
      console.log('Create trip error:', err?.response?.data || err);
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        JSON.stringify(err?.response?.data) ||
        'Failed to create trip.';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // When user taps map button, show map picker
  const handleShowMap = () => setShowMap(true);
  const handleMapSelect = (coords: { latitude: number; longitude: number }) => {
    setMapCoords(coords);
    setShowMap(false);
    const coordString = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
    if (selecting === 'from') handleChange('from', coordString);
    else handleChange('to', coordString);
  };

  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT],
    extrapolate: 'clamp',
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT / 2],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f6fa' }}>
      {/* Blue Header Section */}
      <View style={styles.blueHeader}>
        <Text style={styles.blueHeaderText}>Book Your Journey</Text>
        <Text style={styles.blueHeaderSubtext}>Plan your perfect maritime experience</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* Always Visible Map Section */}
        <View style={styles.mapSection}>
          <View style={styles.mapHeader}>
            <Text style={styles.sectionTitle}>📍 Select Location</Text>
            <View style={styles.mapToggle}>
              <TouchableOpacity
                style={[styles.toggleButton, selecting === 'from' && styles.toggleButtonActive]}
                onPress={() => setSelecting('from')}
              >
                <Text style={[styles.toggleText, selecting === 'from' && styles.toggleTextActive]}>
                  From
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleButton, selecting === 'to' && styles.toggleButtonActive]}
                onPress={() => setSelecting('to')}
              >
                <Text style={[styles.toggleText, selecting === 'to' && styles.toggleTextActive]}>
                  To
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.mapContainer}>
            <MapPicker
              label={`Select ${selecting === 'from' ? 'Departure' : 'Destination'} Location`}
              onLocationSelect={handleMapSelect}
            />
          </View>
          
          <Text style={styles.mapHint}>
            Tap on the map to set your {selecting === 'from' ? 'departure point' : 'destination'}
          </Text>
        </View>

        {/* Location Inputs Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚢 Route Details</Text>
          
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>From</Text>
              <TextInput
                placeholder="Departure marina"
                value={form.from}
                onChangeText={(text) => handleChange('from', text)}
                style={styles.input}
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>To</Text>
              <TextInput
                placeholder="Destination"
                value={form.to}
                onChangeText={(text) => handleChange('to', text)}
                style={styles.input}
                placeholderTextColor="#94A3B8"
              />
            </View>
          </View>
        </View>

        {/* Popular Destinations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌟 Popular Destinations</Text>
          <FlatList
            data={popularDestinations}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.name}
            contentContainerStyle={styles.popularList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.popularCard}
                onPress={() => handlePopularPick('to', item.name)}
              >
                <Text style={styles.popularName}>{item.name}</Text>
                <Text style={styles.popularDesc}>{item.description}</Text>
                <View style={styles.ratingContainer}>
                  <Text style={styles.rating}>⭐ {item.rating}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Trip Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Trip Details</Text>
          
          <View style={styles.inputRow}>
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Date</Text>
              <TouchableOpacity
                style={styles.dateTimeInput}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={[styles.dateTimeText, !form.date && styles.placeholder]}>
                  {form.date ? form.date.toLocaleDateString() : 'Select date'}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={form.date || new Date()}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                />
              )}
            </View>
            
            <View style={styles.inputHalf}>
              <Text style={styles.inputLabel}>Time</Text>
              <TouchableOpacity
                style={styles.dateTimeInput}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={[styles.dateTimeText, !form.time && styles.placeholder]}>
                  {form.time || 'Select time'}
                </Text>
              </TouchableOpacity>
              {showTimePicker && (
                <DateTimePicker
                  value={form.date || new Date()}
                  mode="time"
                  display="default"
                  onChange={handleTimeChange}
                />
              )}
            </View>
          </View>

          <View style={styles.inputFull}>
            <Text style={styles.inputLabel}>Passengers</Text>
            <View style={styles.passengerInput}>
              <TextInput
                value={form.seats}
                onChangeText={(text) => handleChange('seats', text.replace(/[^0-9]/g, ''))}
                keyboardType="numeric"
                style={styles.passengerTextInput}
                placeholder="1"
                placeholderTextColor="#94A3B8"
                maxLength={2}
              />
              <Text style={styles.passengerIcon}>👥</Text>
            </View>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 Additional Notes</Text>
          <TextInput
            placeholder="Add any special requests or notes (optional)"
            value={form.description}
            onChangeText={(text) => handleChange('description', text)}
            style={styles.textArea}
            multiline
            numberOfLines={3}
            placeholderTextColor="#94A3B8"
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.submitButtonText}>Find Available Captains</Text>
          )}
        </TouchableOpacity>

        {/* Pro Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Pro Tips</Text>
          {proTips.map((tip, idx) => (
            <View key={idx} style={styles.tipItem}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDesc}>{tip.desc}</Text>
            </View>
          ))}
        </View>

        {/* Date/Time Pickers */}
        
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // تمت إزالة bgContent نهائياً
  heroHeader: {
    backgroundColor: '#E0F2FE', // أزرق فاتح مثل الهيدر الثاني
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTitle: {
    color: '#1E293B', // لون غامق للوضوح
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  captainsResponseContainer: {
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 24,
  },
  captainsResponseText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 1,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 340,
  },
  scroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  transparentCard: {
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 24,
    marginBottom: 20,
    marginHorizontal: 16,
    paddingVertical: 32,
    paddingHorizontal: 20,
    // لا يوجد حدود
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: '#0077B6',
    paddingTop: Platform.OS === 'ios' ? 56 : 36,
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: '#0077B6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: '#D0E8F2',
    textAlign: 'center',
    fontWeight: '500',
  },
  
  // Map Section
  mapSection: {
    backgroundColor: 'rgba(255,255,255,0.68)',
    marginHorizontal: 4,
    marginTop: 16,
    marginBottom: 0,
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  mapToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#3B82F6',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  mapContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 12,
  },
  mapHint: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  
  // Section Styling
  section: {
    backgroundColor: 'rgba(255,255,255,0.68)',
    marginHorizontal: 4,
    marginTop: 16,
    marginBottom: 0,
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  
  // Input Styling
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  inputFull: {
    marginTop: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'rgba(255,255,255,0.45)',
    color: '#1E293B',
  },
  dateTimeInput: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.45)',
    justifyContent: 'center',
  },
  dateTimeText: {
    fontSize: 16,
    color: '#1E293B',
  },
  placeholder: {
    color: '#94A3B8',
  },
  passengerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.45)',
    paddingRight: 16,
  },
  passengerTextInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
  },
  passengerIcon: {
    fontSize: 18,
  },
  textArea: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: 'rgba(255,255,255,0.45)',
    color: '#1E293B',
    minHeight: 80,
  },
  
  // Popular Destinations
  popularList: {
    paddingRight: 16,
  },
  popularCard: {
    backgroundColor: 'rgba(255,255,255,0.45)',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: 160,
  },
  popularName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  popularDesc: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 16,
  },
  ratingContainer: {
    alignSelf: 'flex-start',
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F59E0B',
  },
  
  // Submit Button
  submitButton: {
    backgroundColor: '#3B82F6',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  
  // Tips Section
  tipsSection: {
    backgroundColor: 'rgba(255,255,255,0.68)',
    marginHorizontal: 4,
    marginTop: 24,
    marginBottom: 0,
    borderRadius: 24,
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B', // لون غامق وواضح
    marginBottom: 16,
  },
  tipItem: {
    marginBottom: 12,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B', // لون غامق وواضح
    marginBottom: 4,
  },
  tipDesc: {
    fontSize: 13,
    color: '#374151', // لون غامق نسبيًا
    lineHeight: 18,
  },
  // New styles for map picker
  containerSheetMap: {
    flex: 1,
    backgroundColor: '#fff', // خلفية بيضاء فقط
  },
  mapFullContainer: {
    width: '100%',
    flex: 1,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    backgroundColor: 'transparent', // بدون لون
    elevation: 2,
    zIndex: 1,
    marginTop: -12,
  },
  bottomSheetCardModern: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(37,99,235,0.12)', // أزرق شفاف
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(37,99,235,0.18)', // حدود أزرق فاتح شفاف
    shadowColor: '#2563eb',
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 2,
  },
  dragIndicatorModern: {
    width: 48,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB', // أغمق قليلاً
    alignSelf: 'center',
    marginBottom: 18,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)', // أبيض شفاف فوق الأزرق
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(37,99,235,0.18)',
    paddingLeft: 8,
  },
  blueHeader: {
    backgroundColor: '#2563eb',
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  blueHeaderText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  blueHeaderSubtext: {
    fontSize: 16,
    color: '#e0e7ff',
    textAlign: 'center',
  },
});