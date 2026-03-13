import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSolo } from '../context/SoloContext';

export default function SoloSummaryScreen() {
  const router = useRouter();
  const { trip, clearTrip } = useSolo();

  if (!trip) return null;

  const doneStops = trip.stops.filter(s => s.completed);
  const skippedStops = trip.stops.filter(s => !s.completed);

  const handleNewTrip = () => {
    clearTrip();
    router.replace('./session/solo');
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroEmoji}>🎉</Text>
          <Text style={s.heroTitle}>Trip Complete</Text>
          <Text style={s.heroSub}>{trip.name}</Text>
          <Text style={s.heroDest}>📍 {trip.destination}</Text>
        </View>

        {/* Stats grid */}
        <Text style={s.label}>Trip stats</Text>
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>60 mi</Text>
            <Text style={s.statLbl}>Total distance</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>1h 2m</Text>
            <Text style={s.statLbl}>Drive time</Text>
          </View>
        </View>
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>{trip.stats.avgSpeed}</Text>
            <Text style={s.statLbl}>Avg speed</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>{trip.stats.topSpeed}</Text>
            <Text style={s.statLbl}>Top speed</Text>
          </View>
        </View>
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>{doneStops.length}</Text>
            <Text style={s.statLbl}>Stops completed</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>{skippedStops.length}</Text>
            <Text style={s.statLbl}>Stops skipped</Text>
          </View>
        </View>

        {/* Stops recap */}
        {trip.stops.length > 0 && (
          <>
            <Text style={s.label}>Stops</Text>
            {trip.stops.map(stop => (
              <View key={stop.id} style={[s.stopRow, !stop.completed && { opacity: 0.4 }]}>
                <Text style={s.stopIcon}>{stop.completed ? '✅' : stop.icon}</Text>
                <View style={s.stopInfo}>
                  <Text style={[s.stopName, !stop.completed && { textDecorationLine: 'line-through', color: '#555' }]}>
                    {stop.name}
                  </Text>
                  {stop.note ? <Text style={s.stopNote}>{stop.note}</Text> : null}
                </View>
                <Text style={stop.completed ? s.stopDone : s.stopSkipped}>
                  {stop.completed ? 'Done' : 'Skipped'}
                </Text>
              </View>
            ))}
          </>
        )}

        <TouchableOpacity style={s.btnPrimary} onPress={handleNewTrip}>
          <Text style={s.btnPrimaryText}>Start new trip</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.btnGhost} onPress={() => router.replace('./home')}>
          <Text style={s.btnGhostText}>Back to home</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  scroll: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  hero: { backgroundColor: 'rgba(232,128,58,0.08)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.2)', borderRadius: 18, padding: 24, alignItems: 'center', marginBottom: 24 },
  heroEmoji: { fontSize: 32, marginBottom: 10 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
  heroSub: { color: '#aaa', fontSize: 14, marginBottom: 4 },
  heroDest: { color: '#555', fontSize: 12 },
  label: { color: '#E8803A', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10, marginTop: 8 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  statCard: { flex: 1, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 12, padding: 14, alignItems: 'center' },
  statVal: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLbl: { color: '#555', fontSize: 10, marginTop: 3 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 12, marginBottom: 7 },
  stopIcon: { fontSize: 16 },
  stopInfo: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopNote: { color: '#555', fontSize: 10, marginTop: 2 },
  stopDone: { color: '#4BC28A', fontSize: 11, fontWeight: '500' },
  stopSkipped: { color: '#555', fontSize: 11 },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24, marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnGhost: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 14, padding: 16, alignItems: 'center' },
  btnGhostText: { color: '#aaa', fontSize: 15 },
});
