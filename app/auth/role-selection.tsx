import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowLeft, Users, Ship } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

export default function RoleSelectionScreen() {
  const params = useLocalSearchParams<{
    name: string;
    email: string;
    phone: string;
    password: string;
    boatType?: string;
    boatId?: string;
    seats?: string;
  }>();
  
  const [selectedRole, setSelectedRole] = useState<'passenger' | 'driver' | null>(null);
  const [boatImage, setBoatImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const hasNavigated = useRef(false);

  const { register, user } = useAuth();

  // Handle navigation after successful registration
  const handleNavigation = useCallback(() => {
    if (user && !isLoading && !hasNavigated.current) {
      const userRole = user.role;
      console.log('Registration navigation - User role:', userRole);
      console.log('Registration navigation - User data:', user);
      
      hasNavigated.current = true;
      
      if (userRole === 'Driver' || userRole === 'driver') {
        console.log('Navigating to driver create page');
        router.replace('/(driver)/create');
      } else if (userRole === 'Passenger' || userRole === 'passenger') {
        console.log('Navigating to passenger trip type selection');
        router.replace('/(passenger)');
      } else {
        console.log('Unknown role, defaulting to passenger');
        router.replace('/(passenger)');
      }
    }
  }, [user, isLoading]);

  useEffect(() => {
    handleNavigation();
  }, [handleNavigation]);

  // Reset navigation flag when component unmounts
  useEffect(() => {
    return () => {
      hasNavigated.current = false;
    };
  }, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setBoatImage(result.assets[0].uri);
    }
  };

  const handleRegister = async () => {
    if (!selectedRole) {
      Alert.alert('Error', 'Please select your role');
      return;
    }

    if (selectedRole === 'driver' && !boatImage) {
      Alert.alert('Error', 'Please upload a photo of your boat');
      return;
    }

    setIsLoading(true);
    // تحديد قيمة الدور كما يتوقعها الباك اند
    const backendRole = selectedRole === 'driver' ? 'Driver' : 'Passenger';
    try {
      let dataToSend: any;
      if (selectedRole === 'driver' && boatImage) {
        const formData = new FormData();
        formData.append('name', String(params.name));
        formData.append('email', String(params.email));
        formData.append('phone', String(params.phone));
        formData.append('password', String(params.password));
        formData.append('role', 'Driver');
        // Add any other required driver fields here (boatType, boatId, seats) if available in params
        if (params.boatType) formData.append('boatType', String(params.boatType));
        if (params.boatId) formData.append('boatId', String(params.boatId));
        if (params.seats) formData.append('seats', String(params.seats));
        formData.append('boatImage', {
          uri: boatImage,
          name: 'boat.jpg',
          type: 'image/jpeg',
        } as any);
        dataToSend = formData;
      } else {
        dataToSend = {
          name: params.name,
          email: params.email,
          phone: params.phone,
          password: params.password,
          role: backendRole,
        };
      }
      await register(dataToSend);
      // Navigation will be handled by useEffect
    } catch (error: any) {
      Alert.alert(
        'Registration Failed',
        error.response?.data?.message || 'Please try again later.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* الهيدر ثابت */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Choose Your Role</Text>
        <Text style={styles.subtitle}>How would you like to use Flucca?</Text>
      </View>

      {/* باقي الصفحة قابل للتمرير */}
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.roleContainer}>
          <TouchableOpacity
            onPress={() => setSelectedRole('passenger')}
            activeOpacity={0.8}
          >
            <Card style={([
              styles.roleCard,
              selectedRole === 'passenger' ? styles.selectedCard : null
            ].filter(Boolean) as any)}>
              <Users size={40} color={selectedRole === 'passenger' ? '#006994' : '#6B7280'} />
              <Text style={([
                styles.roleTitle,
                selectedRole === 'passenger' ? styles.selectedText : null
              ].filter(Boolean) as any)}>
                Passenger
              </Text>
              <Text style={styles.roleDescription}>
                Book boat trips and enjoy water adventures
              </Text>
            </Card>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSelectedRole('driver')}
            activeOpacity={0.8}
          >
            <Card style={([
              styles.roleCard,
              selectedRole === 'driver' ? styles.selectedCard : null
            ].filter(Boolean) as any)}>
              <Ship size={40} color={selectedRole === 'driver' ? '#006994' : '#6B7280'} />
              <Text style={([
                styles.roleTitle,
                selectedRole === 'driver' ? styles.selectedText : null
              ].filter(Boolean) as any)}>
                Captain
              </Text>
              <Text style={styles.roleDescription}>
                Offer boat trips and earn money
              </Text>
            </Card>
          </TouchableOpacity>
        </View>

        {selectedRole === 'driver' && (
          <View style={styles.imageSection}>
            <Text style={styles.imageLabel}>Upload a photo of your boat</Text>
            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
              {boatImage ? (
                <Image source={{ uri: boatImage }} style={styles.boatImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ship size={32} color="#6B7280" />
                  <Text style={styles.imagePlaceholderText}>Tap to upload</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={isLoading}
            disabled={!selectedRole}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  roleContainer: {
    gap: 16,
    marginBottom: 32,
  },
  roleCard: {
    alignItems: 'center',
    paddingVertical: 32,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#006994',
    backgroundColor: '#F0F8FF',
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
    fontFamily: 'Inter-SemiBold',
  },
  selectedText: {
    color: '#006994',
  },
  roleDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  imageSection: {
    marginBottom: 32,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
    fontFamily: 'Inter-SemiBold',
  },
  imageButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  boatImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  imagePlaceholder: {
    height: 200,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    fontFamily: 'Inter-Regular',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
});