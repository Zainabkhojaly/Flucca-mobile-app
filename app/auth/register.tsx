import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ArrowLeft } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

export default function RegisterScreen() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'Passenger',
    boatType: '',
    boatId: '',
    seats: '',
    boatImage: null as any,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { register } = useAuth();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.role === 'Driver') {
      if (!formData.boatType.trim()) newErrors.boatType = 'Boat type is required';
      if (!formData.boatId.trim()) newErrors.boatId = 'Boat ID is required';
      if (!formData.seats.trim() || isNaN(Number(formData.seats)) || Number(formData.seats) < 1) newErrors.seats = 'Seats must be a positive number';
      // boatImage is optional
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;
    // Navigate to role selection with form data (if you have a role selection page, otherwise submit here)
    // For simplicity, submit here
    setIsLoading(true);
    try {
      // Prepare data for backend
      const data: any = { ...formData };
      if (formData.role === 'Driver' && formData.boatImage) {
        // If using file upload, handle accordingly
        data.boatImage = formData.boatImage;
      }
      await register(data);
      Alert.alert('Success', 'Registration successful!');
      router.replace('/auth/login');
    } catch (err: any) {
      Alert.alert('Registration failed', err.message || 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      updateFormData('boatImage', result.assets[0]);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <ArrowLeft size={24} color="#1F2937" />
            </TouchableOpacity>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join the Flucca community</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Full Name"
              value={formData.name}
              onChangeText={(value) => updateFormData('name', value)}
              placeholder="Enter your full name"
              error={errors.name}
            />

            <Input
              label="Email"
              value={formData.email}
              onChangeText={(value) => updateFormData('email', value)}
              placeholder="Enter your email"
              keyboardType="email-address"
              error={errors.email}
            />

            <Input
              label="Phone Number"
              value={formData.phone}
              onChangeText={(value) => updateFormData('phone', value)}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              error={errors.phone}
            />

            <Input
              label="Password"
              value={formData.password}
              onChangeText={(value) => updateFormData('password', value)}
              placeholder="Create a password"
              secureTextEntry
              error={errors.password}
            />

            <Input
              label="Confirm Password"
              value={formData.confirmPassword}
              onChangeText={(value) => updateFormData('confirmPassword', value)}
              placeholder="Confirm your password"
              secureTextEntry
              error={errors.confirmPassword}
            />

            {/* Role selection */}
            <View style={{ flexDirection: 'row', marginVertical: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: formData.role === 'Passenger' ? '#006994' : '#E0E0E0', padding: 12, borderRadius: 8, marginRight: 8 }}
                onPress={() => updateFormData('role', 'Passenger')}
              >
                <Text style={{ color: formData.role === 'Passenger' ? '#fff' : '#333', textAlign: 'center', fontWeight: 'bold' }}>Passenger</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: formData.role === 'Driver' ? '#006994' : '#E0E0E0', padding: 12, borderRadius: 8 }}
                onPress={() => updateFormData('role', 'Driver')}
              >
                <Text style={{ color: formData.role === 'Driver' ? '#fff' : '#333', textAlign: 'center', fontWeight: 'bold' }}>Driver (Captain)</Text>
              </TouchableOpacity>
            </View>

            {/* Driver-specific fields */}
            {formData.role === 'Driver' && (
              <>
                <Input
                  label="Boat Type"
                  value={formData.boatType}
                  onChangeText={(value) => updateFormData('boatType', value)}
                  placeholder="e.g. Felucca, Yacht"
                  error={errors.boatType}
                />
                <Input
                  label="Boat ID"
                  value={formData.boatId}
                  onChangeText={(value) => updateFormData('boatId', value)}
                  placeholder="Boat Registration ID"
                  error={errors.boatId}
                />
                <Input
                  label="Number of Seats"
                  value={formData.seats}
                  onChangeText={(value) => updateFormData('seats', value)}
                  placeholder="e.g. 8"
                  keyboardType="numeric"
                  error={errors.seats}
                />
                {/* <TouchableOpacity onPress={handlePickImage} style={{ marginVertical: 8, backgroundColor: '#E0E0E0', borderRadius: 8, padding: 12 }}>
                  <Text style={{ color: '#333', textAlign: 'center' }}>{formData.boatImage ? 'Change Boat Image' : 'Pick Boat Image (optional)'}</Text>
                </TouchableOpacity>
                {formData.boatImage && (
                  <Text style={{ color: '#006994', textAlign: 'center', marginBottom: 8 }}>Image selected: {formData.boatImage.fileName || formData.boatImage.uri || 'Image'}</Text>
                )} */}
              </>
            )}

            <Button
              title="Continue"
              onPress={handleRegister}
              loading={isLoading}
              style={styles.continueButton}
            />

            <View style={styles.linkContainer}>
              <Text style={styles.linkText}>Already have an account? </Text>
              <Link href="/auth/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.link}>Sign in</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 60,
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 24,
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
    fontFamily: 'Inter-Regular',
  },
  form: {
    flex: 1,
  },
  continueButton: {
    marginTop: 8,
  },
  linkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  linkText: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Inter-Regular',
  },
  link: {
    fontSize: 16,
    color: '#006994',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
});