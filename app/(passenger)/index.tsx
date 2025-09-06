import React, { useLayoutEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, ScrollView, ImageBackground } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useNavigation } from 'expo-router';
// If you have react-native-linear-gradient installed, uncomment the next line:
// import LinearGradient from 'react-native-linear-gradient';

const rideTypes = [
  {
    id: 'private',
    title: 'Private Charter',
    subtitle: 'Your own exclusive boat experience',
    description: 'Enjoy a personalized journey with complete privacy and flexibility',
    icon: <MaterialCommunityIcons name="sail-boat" size={36} color="#2563eb" />,
    price: '$35-65',
    features: ['Exclusive boat', 'Flexible timing', 'Custom route', 'Premium service'],
    color: '#2563eb',
    route: '/(passenger)/(tabs)/create',
    popular: true,
  },
  {
    id: 'shared',
    title: 'Shared Voyage',
    subtitle: 'Join other passengers on scenic routes',
    description: 'Connect with fellow travelers while exploring beautiful destinations',
    icon: <Ionicons name="people" size={36} color="#2563eb" />,
    price: '$18-35',
    features: ['Group experience', 'Fixed routes', 'Social atmosphere', 'Cost-effective'],
    color: '#0d9488',
    route: '/(passenger)/(tabs)/discover',
    popular: false,
  },
];

const { width } = Dimensions.get('window');

function Index() {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions?.({ headerShown: false });
  }, [navigation]);
  return (
    <ImageBackground
      source={require('../../assets/images/boat-bg.jpg')}
      style={styles.bgImage}
      resizeMode="cover"
    >
      {/* Overlay to dim background if needed */}
      <View style={styles.bgOverlay} />
      <View style={styles.bgContent}>
        {/* Header Section (Blue, rounded, like booking page) */}
        <View style={styles.heroHeader}>
          <Text style={styles.heroTitle}>Select Your Experience</Text>
          <Text style={styles.heroSubtitle}>Choose your perfect maritime adventure and embark on an unforgettable journey across pristine waters</Text>
        </View>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Badge and header (removed old header) */}
          {/* Ride type cards */}
          <View style={styles.optionsContainer}>
            {rideTypes.map((rideType) => (
              <TouchableOpacity
                key={rideType.id}
                style={[
                  styles.card,
                  { borderColor: '#2563eb', shadowColor: '#2563eb' },
                  rideType.popular && styles.popularCard,
                ]}
                activeOpacity={0.93}
                onPress={() => router.push({ pathname: rideType.route as any })}
              >
                {rideType.popular && (
                  <View style={styles.popularBadge}>
                    <Ionicons name="star" size={14} color="#fff" />
                    <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
                  </View>
                )}
                <View style={styles.iconContainer}>{rideType.icon}</View>
                <Text style={[styles.title, { color: '#2563eb' }]}>{rideType.title}</Text>
                <Text style={styles.subtitle}>{rideType.subtitle}</Text>
                <Text style={styles.description}>{rideType.description}</Text>
                <View style={styles.featuresContainer}>
                  {rideType.features.map((feature, idx) => (
                    <View key={idx} style={styles.featureItem}>
                      <View style={[styles.featureDot, { backgroundColor: '#2563eb' }]} />
                      <Text style={[styles.featureText, { color: '#2563eb' }]}>{feature}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </View>
          {/* Pro Tips section */}
          <View style={styles.tipsSection}>
            <View style={styles.tipsBadgeRow}>
              <Ionicons name="sparkles" size={18} color="#2563eb" style={{ marginRight: 6 }} />
              <Text style={styles.tipsBadgeText}>Pro Tips</Text>
            </View>
            <View style={styles.tipBox}><Text style={styles.tipTitle}>Early Booking</Text><Text style={styles.tipText}>Secure the best rates and availability</Text></View>
            <View style={styles.tipBox}><Text style={styles.tipTitle}>Weather Updates</Text><Text style={styles.tipText}>Real-time conditions and forecasts</Text></View>
            <View style={styles.tipBox}><Text style={styles.tipTitle}>Free Cancellation</Text><Text style={styles.tipText}>Up to 24 hours before departure</Text></View>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

export default Index;

const styles = StyleSheet.create({
  bgImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)', // خفيف لتوضيح العناصر فوق الخلفية
    zIndex: 1,
  },
  bgContent: {
    flex: 1,
    zIndex: 2,
  },
  heroHeader: {
    backgroundColor: 'rgba(37,99,235,0.88)', // أزرق شبه شفاف
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#2563eb',
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroSubtitle: {
    color: '#e0e7ff',
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 340,
  },
  container: {
    alignItems: 'center',
    paddingTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 16,
    shadowColor: '#2563eb',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2563eb',
  },
  badgeText: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 1,
    marginLeft: 4,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#1e293b',
  },
  subheader: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    maxWidth: 400,
  },
  optionsContainer: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: width - 32,
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 24,
    marginBottom: 28,
    padding: 24,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    alignItems: 'center',
    position: 'relative',
  },
  popularCard: {
    shadowOpacity: 0.15,
    elevation: 6,
  },
  popularBadge: {
    position: 'absolute',
    top: -18,
    left: '50%',
    transform: [{ translateX: -60 }],
    backgroundColor: '#f59e42',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  popularBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
    letterSpacing: 1,
  },
  iconContainer: {
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#334155',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: 14,
    textAlign: 'center',
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  featureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#334155',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    marginRight: 8,
  },
  perTrip: {
    fontSize: 14,
    color: '#64748b',
  },
  tipsSection: {
    marginTop: 24,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.68)',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#2563eb',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  tipsBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  tipsBadgeText: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 1,
  },
  tipBox: {
    backgroundColor: '#f0f6fa',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  tipTitle: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 15,
    marginBottom: 2,
  },
  tipText: {
    color: '#64748b',
    fontSize: 13,
  },
}); 