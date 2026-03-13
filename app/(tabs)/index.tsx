import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/Authcontext';

const TRIP_OPTIONS = [
  {
    id: 'solo',
    icon: '🧭',
    title: 'Start Solo Trip',
    desc: 'Just you — track your own route',
    route: '/session/solo',
    primary: true,
  },
  {
    id: 'join',
    icon: '🔗',
    title: 'Join Group Trip',
    desc: 'Enter a code to join someone\'s Karavan',
    route: '/session/join',
    primary: false,
  },
  {
    id: 'group',
    icon: '👥',
    title: 'Create Group Trip',
    desc: 'Start a session and invite your group',
    route: '/session/create',
    primary: false,
  },
  {
    id: 'parental',
    icon: '🛡️',
    title: 'Create Parental Trip',
    desc: 'Monitor your family\'s live locations',
    route: '/session/parental',
    primary: false,
  },
];

const RECENT_TRIPS = [
  { id: '1', name: 'Weekend Trip', code: 'KRV·482', date: '2 days ago', color: '#E8803A' },
  { id: '2', name: 'Family Drive', code: 'KRV·219', date: '1 week ago', color: '#4BC28A' },
];

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const firstName = user?.email?.split('@')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{firstName[0].toUpperCase()}</Text>
            </View>
            <Text style={styles.greeting}>Hey, {firstName} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => { logout(); router.replace('/login'); }}
          >
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Where are we{'\n'}
            <Text style={styles.heroAccent}>headed today?</Text>
          </Text>
          <Text style={styles.heroSub}>Pick a trip type to get started.</Text>
        </View>

        {/* Trip type cards */}
        <Text style={styles.sectionLabel}>Choose a trip type</Text>
        <View style={styles.cards}>
          {TRIP_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[styles.card, option.primary ? styles.cardPrimary : styles.cardSecondary]}
              onPress={() => router.push(option.route as any)}
              activeOpacity={0.8}
            >
              <View style={[styles.cardIcon, { backgroundColor: option.primary ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.05)' }]}>
                <Text style={styles.cardIconText}>{option.icon}</Text>
              </View>
              <View style={styles.cardText}>
                <Text style={[styles.cardTitle, option.primary && { color: '#fff' }]}>
                  {option.title}
                </Text>
                <Text style={[styles.cardDesc, option.primary && { color: 'rgba(255,255,255,0.65)' }]}>
                  {option.desc}
                </Text>
              </View>
              <Text style={[styles.cardArrow, option.primary && { color: 'rgba(255,255,255,0.7)' }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent trips */}
        <Text style={[styles.sectionLabel, { marginTop: 28 }]}>Recent</Text>
        {RECENT_TRIPS.map((trip) => (
          <View key={trip.id} style={styles.recentRow}>
            <View style={styles.recentLeft}>
              <View style={[styles.recentDot, { backgroundColor: trip.color }]} />
              <Text style={styles.recentName}>{trip.name} · {trip.code}</Text>
            </View>
            <Text style={styles.recentDate}>{trip.date}</Text>
          </View>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  scroll: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },

  topBar: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 28,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: '#E8803A', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  greeting: { color: '#555', fontSize: 13 },
  logoutBtn: { padding: 6 },
  logoutText: { color: '#E8803A', fontSize: 13 },

  hero: { marginBottom: 28 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5, lineHeight: 34, marginBottom: 6 },
  heroAccent: { color: '#E8803A' },
  heroSub: { color: '#555', fontSize: 13 },

  sectionLabel: {
    color: '#E8803A', fontSize: 10, fontWeight: '500',
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12,
  },

  cards: { gap: 10 },
  card: {
    borderRadius: 16, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  cardPrimary: {
    backgroundColor: '#E8803A',
    shadowColor: '#E8803A', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  cardSecondary: {
    backgroundColor: '#1a1a24',
    borderWidth: 1, borderColor: '#2a2a38',
  },
  cardIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  cardIconText: { fontSize: 20 },
  cardText: { flex: 1 },
  cardTitle: { color: '#ddd', fontSize: 14, fontWeight: '700', marginBottom: 2 },
  cardDesc: { color: '#555', fontSize: 11 },
  cardArrow: { color: '#333', fontSize: 18 },

  recentRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38',
    borderRadius: 12, padding: 12, marginBottom: 8,
  },
  recentLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  recentDot: { width: 8, height: 8, borderRadius: 4 },
  recentName: { color: '#aaa', fontSize: 12 },
  recentDate: { color: '#333', fontSize: 11 },
});