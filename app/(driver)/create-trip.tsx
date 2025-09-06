import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
} from 'react-native';
import { tripApi } from '@/services/api';
import { router } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';

// Define InputField component outside of the CreateTrip component
const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  required = false,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  keyboardType?: any;
  multiline?: boolean;
  required?: boolean;
  error?: string;
}) => (
  <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>
      {label} {required && <Text style={styles.required}>*</Text>}
    </Text>
    <TextInput
      style={[styles.input, error ? styles.inputError : null, multiline && styles.multilineInput]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
      multiline={multiline}
      placeholderTextColor="#9CA3AF"
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

export default function CreateTrip() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<Date | null>(null);
  const [seats, setSeats] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!from.trim()) newErrors.from = 'Departure location is required';
    if (!to.trim()) newErrors.to = 'Destination is required';
    if (!date) newErrors.date = 'Date is required';
    if (!time) newErrors.time = 'Time is required';
    if (!seats.trim()) newErrors.seats = 'Number of seats is required';
    if (seats && (isNaN(Number(seats)) || Number(seats) < 1)) {
      newErrors.seats = 'Please enter a valid number of seats';
    }
    if (price && (isNaN(Number(price)) || Number(price) < 0)) {
      newErrors.price = 'Please enter a valid price';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Error', 'Please fix the errors in the form.');
      return;
    }

    setLoading(true);
    try {
      const combinedDate = new Date(date!);
      combinedDate.setHours(time!.getHours());
      combinedDate.setMinutes(time!.getMinutes());
      combinedDate.setSeconds(0);
      combinedDate.setMilliseconds(0);

      const tripData: any = {
        from,
        to,
        date: combinedDate.toISOString().split('T')[0],
        time: time!.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        seats: Number(seats),
        price: price ? Number(price) : 0,
        description,
        type: 'public',
      };

      if (lat && lng) {
        tripData.location = { lat: Number(lat), lng: Number(lng) };
      }

      await tripApi.createTrip(tripData);
      Alert.alert('Success', 'Trip created successfully!', [
        { text: 'OK', onPress: () => router.replace('/(driver)/create') }
      ]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to create trip.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Custom Blue Header - flush with top */}
      <View style={{
        backgroundColor: '#0369A1',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        paddingTop: 60, // for status bar spacing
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
          Create Boat Trip
        </Text>
        <Text style={{ color: '#e0e0e0', fontSize: 15, textAlign: 'center', marginTop: 6 }}>
          Share your journey on the water
        </Text>
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={24}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Route Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚢 Route Details</Text>
            <View style={styles.routeContainer}>
              <InputField
                label="From"
                value={from}
                onChangeText={setFrom}
                placeholder="Departure port or location"
                required
                error={errors.from}
              />
              <View style={styles.routeConnector}>
                <Text style={styles.routeArrow}>⬇</Text>
              </View>
              <InputField
                label="To"
                value={to}
                onChangeText={setTo}
                placeholder="Destination port or location"
                required
                error={errors.to}
              />
            </View>
          </View>

          {/* Date & Time Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Schedule</Text>
            <View style={styles.dateTimeContainer}>
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                style={[styles.dateTimeButton, errors.date ? styles.inputError : null]}
              >
                <Text style={styles.dateTimeLabel}>Date *</Text>
                <Text style={styles.dateTimeValue}>
                  {date ? date.toLocaleDateString() : 'Select Date'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowTimePicker(true)}
                style={[styles.dateTimeButton, errors.time ? styles.inputError : null]}
              >
                <Text style={styles.dateTimeLabel}>Time *</Text>
                <Text style={styles.dateTimeValue}>
                  {time ? time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : 'Select Time'}
                </Text>
              </TouchableOpacity>
            </View>
            {errors.date && <Text style={styles.errorText}>{errors.date}</Text>}
            {errors.time && <Text style={styles.errorText}>{errors.time}</Text>}
          </View>

          {/* Trip Details Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚓ Trip Details</Text>
            <View style={styles.tripDetailsContainer}>
              <InputField
                label="Available Seats"
                value={seats}
                onChangeText={setSeats}
                placeholder="e.g., 4"
                keyboardType="numeric"
                required
                error={errors.seats}
              />
              <InputField
                label="Price per Person"
                value={price}
                onChangeText={setPrice}
                placeholder="e.g., 50 (optional)"
                keyboardType="numeric"
                error={errors.price}
              />
            </View>
          </View>

          {/* Description Section */}
          <View style={styles.section}>
            <InputField
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Tell passengers about your boat, route highlights, or any special requirements..."
              multiline
            />
          </View>

          {/* Location Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📍 Pickup Location (Optional)</Text>
            <Text style={styles.sectionDescription}>
              Add precise coordinates for easier meetup
            </Text>
            <View style={styles.locationContainer}>
              <InputField
                label="Latitude"
                value={lat}
                onChangeText={setLat}
                placeholder="e.g., 25.2048"
                keyboardType="numeric"
              />
              <InputField
                label="Longitude"
                value={lng}
                onChangeText={setLng}
                placeholder="e.g., 55.2708"
                keyboardType="numeric"
              />
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Creating Trip...' : 'Create Trip'}
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Date/Time pickers can remain here */}
        {showDatePicker && (
          <DateTimePicker
            value={date || new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                setDate(selectedDate);
                setErrors(prev => ({ ...prev, date: '' }));
              }
            }}
            minimumDate={new Date()}
          />
        )}
        {showTimePicker && (
          <DateTimePicker
            value={time || new Date()}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedTime) => {
              setShowTimePicker(false);
              if (selectedTime) {
                setTime(selectedTime);
                setErrors(prev => ({ ...prev, time: '' }));
              }
            }}
          />
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#0369A1',
    paddingTop: Platform.OS === 'ios' ? 20 : 30, // Adjusted padding
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#BFDBFE',
    textAlign: 'center',
    opacity: 0.9,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120, // Ensures button is always above the footer/tab bar
    flexGrow: 1, // Ensures the scrollable area fills the remaining space
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#1F2937',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  inputError: {
    borderColor: '#EF4444',
    borderWidth: 1.5,
  },
  multilineInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginTop: 4,
  },
  routeContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  routeConnector: {
    alignItems: 'center',
    marginVertical: 8,
  },
  routeLine: {
    width: 2,
    height: 20,
    backgroundColor: '#0369A1',
    marginBottom: 4,
  },
  routeArrow: {
    fontSize: 20,
    color: '#0369A1',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  dateTimeLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  dateTimeValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0369A1',
  },
  tripDetailsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  locationContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  submitButton: {
    backgroundColor: '#0369A1',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#0369A1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});