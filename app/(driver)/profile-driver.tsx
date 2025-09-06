// محتوى app/(tabs)/profile-driver.tsx بالكامل هنا 
import { Button } from '@/components/ui/Button';
import { router } from 'expo-router';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { useState, useEffect } from 'react';
import api from '@/services/api';
import { Alert } from 'react-native';
import { API_BASE_URL } from '@/services/api';
import { Ionicons } from '@expo/vector-icons';

// Extend User type locally to include driver fields
interface DriverUser {
  name?: string;
  email?: string;
  phone?: string;
  boatType?: string;
  seats?: number;
  boatImage?: string;
  profileImage?: string; // for captain avatar (optional)
}

function getFullImageUrl(imgPath: string | undefined) {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return API_BASE_URL + imgPath;
}

export default function ProfileDriver() {
  const { user, logout } = useAuth();
  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: '#f0f6fa' }}>
        <View style={styles.blueHeader}>
          <View style={styles.profileIconContainer}>
            <Ionicons name="boat" size={40} color="#006994" />
          </View>
          <Text style={styles.blueHeaderText}>Captain Profile</Text>
          <Text style={styles.blueHeaderSubtext}>No user data found</Text>
        </View>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.profileCard}>
            <Text style={styles.errorText}>No user data found.</Text>
            <Button
              title="Go to Login"
              onPress={() => router.replace('/auth/login')}
              style={styles.uploadBtn}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  const driver = user as DriverUser;
  const [uploading, setUploading] = useState(false);
  const [boatImage, setBoatImage] = useState(getFullImageUrl(driver?.boatImage));
  // Avatar logic: use profileImage if available, else show initial
  const avatarSource = driver?.profileImage ? { uri: driver.profileImage } : null;

  useEffect(() => {
    setBoatImage(getFullImageUrl(driver?.boatImage));
  }, [driver?.boatImage]);

  const pickAndUploadBoatImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setUploading(true);
      const formData = new FormData();
      formData.append('boatImage', {
        uri: result.assets[0].uri,
        name: 'boat.jpg',
        type: 'image/jpeg',
      } as any);
      try {
        const response = await api.post('/api/auth/upload-boat-image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const imgUrl = getFullImageUrl(response.data.boatImage);
        setBoatImage(imgUrl);
        Alert.alert('Success', 'Boat image uploaded!');
      } catch (err) {
        Alert.alert('Error', 'Failed to upload image');
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f6fa' }}>
      {/* Blue Header Section */}
      <View style={styles.blueHeader}>
        <View style={styles.profileIconContainer}>
          <Ionicons name="boat" size={40} color="#006994" />
        </View>
        <Text style={styles.blueHeaderText}>Captain Profile</Text>
        <Text style={styles.blueHeaderSubtext}>Manage your captain account</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.cardHeader}>
            <View style={styles.avatarContainer}>
              {avatarSource ? (
                <Image source={avatarSource} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarLetter}>
                    {(driver?.name && typeof driver.name === 'string' && driver.name.length > 0)
                      ? driver.name.charAt(0).toUpperCase()
                      : '?'}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.welcomeSection}>
              <Text style={styles.welcomeText}>Welcome Captain!</Text>
              <Text style={styles.userName}>{driver?.name || 'Captain'}</Text>
            </View>
          </View>

          {/* User Information */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="person-outline" size={20} color="#006994" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{driver?.name || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="mail-outline" size={20} color="#006994" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Email Address</Text>
                <Text style={styles.infoValue}>{driver?.email || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="call-outline" size={20} color="#006994" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone Number</Text>
                <Text style={styles.infoValue}>{driver?.phone || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="boat-outline" size={20} color="#006994" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Boat Type</Text>
                <Text style={styles.infoValue}>{driver?.boatType || 'Not provided'}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <View style={styles.iconWrapper}>
                <Ionicons name="people-outline" size={20} color="#006994" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Available Seats</Text>
                <Text style={styles.infoValue}>{driver?.seats ?? 'Not provided'}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Boat Information Card */}
        <View style={styles.boatCard}>
          <Text style={styles.boatCardTitle}>Boat Information</Text>
          
          {boatImage ? (
            <Image source={{ uri: boatImage }} style={styles.boatImage} />
          ) : (
            <View style={styles.noImageContainer}>
              <Ionicons name="boat" size={48} color="#64748b" />
              <Text style={styles.noImageText}>No boat image uploaded</Text>
            </View>
          )}
          
          <Button
            title={uploading ? 'Uploading...' : 'Upload Boat Image'}
            onPress={pickAndUploadBoatImage}
            disabled={uploading}
            style={styles.uploadBtn}
          />
        </View>

        {/* Logout Button */}
        <View style={styles.logoutContainer}>
          <Button
            title="Logout"
            variant="secondary"
            style={styles.logoutBtn}
            onPress={async () => {
              await logout();
              router.replace('/auth/login');
            }}
          />
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Captain Performance</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="boat" size={24} color="#006994" />
              <Text style={styles.statNumber}>24</Text>
              <Text style={styles.statLabel}>Trips Completed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="star" size={24} color="#F59E42" />
              <Text style={styles.statNumber}>4.9</Text>
              <Text style={styles.statLabel}>Captain Rating</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time" size={24} color="#10B981" />
              <Text style={styles.statNumber}>120h</Text>
              <Text style={styles.statLabel}>Sea Hours</Text>
            </View>
          </View>
        </View>

        {/* Info Footer */}
        <View style={styles.footerInfo}>
          <Text style={styles.footerText}>
            As a verified captain, your information is secured and your boat details are protected. 
            Keep your profile updated for better bookings.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  // Blue Header Styles (same as passenger)
  blueHeader: {
    backgroundColor: '#006994',
    paddingTop: 60,
    paddingBottom: 36,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  profileIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  blueHeaderText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  blueHeaderSubtext: {
    fontSize: 15,
    color: '#e0e0e0',
    textAlign: 'center',
  },

  // Content Styles
  scrollContainer: {
    padding: 20,
    paddingTop: 30,
    paddingBottom: 120, // Ensures last card is always above the footer/tab bar
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#2563eb',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#006994',
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    resizeMode: 'cover',
  },
  welcomeSection: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 4,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#006994',
    marginTop: 2,
  },

  // Info Section
  infoSection: {
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#e0e7ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#006994',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginLeft: 56,
  },

  // Boat Information Card
  boatCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#2563eb',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  boatCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006994',
    marginBottom: 12,
    textAlign: 'center',
  },
  boatImage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: '#e0e7ef',
  },
  noImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  noImageText: {
    color: '#64748b',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  uploadBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    backgroundColor: '#006994',
  },

  // Logout Container & Button
  logoutContainer: {
    marginBottom: 20,
  },
  logoutBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    width: '100%',
    backgroundColor: '#e11d48',
  },

  // Stats Card
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#2563eb',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#006994',
    marginBottom: 12,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#006994',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },

  // Footer
  footerInfo: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  footerText: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
  },

  // Error state
  errorText: {
    fontSize: 18,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20,
  },
});