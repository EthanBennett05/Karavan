import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Modal, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSolo } from '../context/SoloContext';
import { useLocation } from '../../hooks/useLocation';
import KaravanMap, { MapStop } from '../../components/KaravanMap';

type Tab = 'nav' | 'stops' | 'stats';

// Mock destination — replace with real geocoding later
const MOCK_DESTINATION = { lat: 36.1627, lng: -86.7816, name: 'Nashville, TN' };

export default function SoloMapScreen() {
  const router = useRouter();
  const { trip, addStop, completeStop, endTrip } = useSolo();
  const { coords, trail, error } = useLocation({ trackTrail: true });

  const [activeTab, setActiveTab] = useState<Tab>('nav');
  const [showAddStop, setShowAddStop] = useState(false);
  const [newStopIcon, setNewStopIcon] = useState('📍');
  const [newStopName, setNewStopName] = useState('');
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  if (!trip) return null;

  // Convert stops to map format with mock coords
  const mapStops: MapStop[] = trip.stops
    .filter(s => !s.completed)
    .map((s, i) => ({
      id: s.id,
      icon: s.icon,
      name: s.name,
      // Mock coords offset from user — replace with geocoding
      lat: (coords?.lat ?? 36.0) + (i + 1) * 0.01,
      lng: (coords?.lng ?? -86.7) + (i + 1) * 0.01,
    }));

  const handleAddStop = () => {
    if (!newStopName.trim()) return;
    addStop({ icon: newStopIcon, name: newStopName, note: '' });
    setNewStopName('');
    setShowAddStop(false);
  };

  const handleEndTrip = () => {
    endTrip();
    router.replace('/session/solo-summary');
  };

  const ICONS = ['📍', '⛽', '🍔', '☕', '🏥', '🏪', '🚻', '🛑'];
  const TABS: { key: Tab; label: string }[] = [
    { key: 'nav',   label: 'Nav'   },
    { key: 'stops', label: 'Stops' },
    { key: 'stats', label: 'Stats' },
  ];

  const pendingStops = trip.stops.filter(s => !s.completed);
  const doneStops    = trip.stops.filter(s => s.completed);

  return (
    <SafeAreaView style={s.container}>

      {/* ── REAL MAP ── */}
      <View style={s.mapArea}>
        {coords ? (
          <KaravanMap
            userLat={coords.lat}
            userLng={coords.lng}
            stops={mapStops}
            destination={MOCK_DESTINATION}
            showTrail
            trailCoords={trail}
          />
        ) : (
          <View style={s.mapLoading}>
            <Text style={s.mapLoadingText}>
              {error ?? 'Getting your location...'}
            </Text>
          </View>
        )}

        <View style={s.mapTopOverlay}>
          <View style={s.destPill}>
            <Text style={s.destText}>📍 {trip.destination} — {trip.stats.distanceRemaining}</Text>
          </View>
          <View style={s.soloChip}>
            <Text style={s.soloChipText}>🧭 Solo</Text>
          </View>
        </View>
      </View>

      {/* Bottom sheet */}
      <View style={s.bottomSheet}>
        <View style={s.handle} />
        <View style={s.sheetHeader}>
          <Text style={s.sheetTitle}>{trip.name}</Text>
        </View>

        <View style={s.tabRow}>
          {TABS.map(tab => (
            <TouchableOpacity
              key={tab.key}
              style={[s.tabBtn, activeTab === tab.key && s.tabBtnActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[s.tabText, activeTab === tab.key && s.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 200 }}>
          {activeTab === 'nav' && (
            <View>
              <View style={s.statsRow}>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.eta}</Text><Text style={s.statLbl}>ETA</Text></View>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.currentSpeed}</Text><Text style={s.statLbl}>Speed</Text></View>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.distanceRemaining}</Text><Text style={s.statLbl}>Remaining</Text></View>
              </View>
              <View style={s.speedCard}>
                <View style={s.speedHeader}>
                  <Text style={s.speedLabel}>Current speed</Text>
                  <Text style={s.speedVal}>{trip.stats.currentSpeed}</Text>
                </View>
                <View style={s.speedTrack}>
                  <View style={[s.speedFill, { width: '62%' }]} />
                </View>
              </View>
            </View>
          )}

          {activeTab === 'stops' && (
            <View>
              {pendingStops.map(stop => (
                <TouchableOpacity key={stop.id} style={s.stopRow} onPress={() => completeStop(stop.id)}>
                  <Text style={s.stopIcon}>{stop.icon}</Text>
                  <View style={s.stopInfo}>
                    <Text style={s.stopName}>{stop.name}</Text>
                    {stop.note ? <Text style={s.stopNote}>{stop.note}</Text> : null}
                  </View>
                  <Text style={s.stopPending}>Tap ✓</Text>
                </TouchableOpacity>
              ))}
              {doneStops.map(stop => (
                <View key={stop.id} style={[s.stopRow, { opacity: 0.4 }]}>
                  <Text style={s.stopIcon}>✅</Text>
                  <View style={s.stopInfo}>
                    <Text style={[s.stopName, { textDecorationLine: 'line-through', color: '#555' }]}>{stop.name}</Text>
                  </View>
                  <Text style={s.stopDone}>Done</Text>
                </View>
              ))}
              <TouchableOpacity style={s.addStopBtn} onPress={() => setShowAddStop(true)}>
                <Text style={s.addStopText}>+ Add stop</Text>
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'stats' && (
            <View>
              <View style={s.statsRow}>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.distanceCovered}</Text><Text style={s.statLbl}>Covered</Text></View>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.driveTime}</Text><Text style={s.statLbl}>Drive time</Text></View>
              </View>
              <View style={s.statsRow}>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.avgSpeed}</Text><Text style={s.statLbl}>Avg speed</Text></View>
                <View style={s.statCard}><Text style={s.statVal}>{trip.stats.topSpeed}</Text><Text style={s.statLbl}>Top speed</Text></View>
              </View>
            </View>
          )}
        </ScrollView>

        <TouchableOpacity style={s.endBtn} onPress={() => setShowEndConfirm(true)}>
          <Text style={s.endBtnText}>End trip</Text>
        </TouchableOpacity>
      </View>

      {/* Add stop modal */}
      <Modal visible={showAddStop} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <Text style={s.modalTitle}>Add a stop</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {ICONS.map(icon => (
                <TouchableOpacity
                  key={icon}
                  style={[s.iconBtn, newStopIcon === icon && s.iconBtnActive]}
                  onPress={() => setNewStopIcon(icon)}
                >
                  <Text style={s.iconBtnText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              style={s.modalInput} placeholder="Stop name or address"
              placeholderTextColor="#444" value={newStopName} onChangeText={setNewStopName}
            />
            <TouchableOpacity
              style={[s.btnPrimary, !newStopName.trim() && { opacity: 0.4 }]}
              onPress={handleAddStop} disabled={!newStopName.trim()}
            >
              <Text style={s.btnPrimaryText}>Add stop</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={() => setShowAddStop(false)}>
              <Text style={s.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* End confirm */}
      <Modal visible={showEndConfirm} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={[s.modalSheet, { margin: 24 }]}>
            <Text style={s.modalTitle}>End trip?</Text>
            <Text style={s.confirmSub}>Your stats and route will be saved.</Text>
            <TouchableOpacity style={s.btnPrimary} onPress={handleEndTrip}>
              <Text style={s.btnPrimaryText}>Yes, end trip</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={() => setShowEndConfirm(false)}>
              <Text style={s.cancelText}>Keep going</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  mapArea: { flex: 1, position: 'relative' },
  mapLoading: { flex: 1, backgroundColor: '#1a1d24', alignItems: 'center', justifyContent: 'center' },
  mapLoadingText: { color: '#555', fontSize: 13 },
  mapTopOverlay: { position: 'absolute', top: 16, left: 12, right: 12, flexDirection: 'row', gap: 8 },
  destPill: { flex: 1, backgroundColor: 'rgba(18,18,24,0.9)', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  destText: { color: '#555', fontSize: 11 },
  soloChip: { backgroundColor: 'rgba(232,128,58,0.9)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  soloChipText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottomSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 20, borderTopWidth: 1, borderTopColor: '#1e1e28' },
  handle: { width: 36, height: 4, backgroundColor: '#2a2a38', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  sheetHeader: { marginBottom: 12 },
  sheetTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  tabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#E8803A', borderColor: '#E8803A' },
  tabText: { color: '#555', fontSize: 11, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  statCard: { flex: 1, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 12, alignItems: 'center' },
  statVal: { color: '#fff', fontSize: 18, fontWeight: '800' },
  statLbl: { color: '#555', fontSize: 9, marginTop: 2 },
  speedCard: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 12, marginBottom: 4 },
  speedHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  speedLabel: { color: '#aaa', fontSize: 11 },
  speedVal: { color: '#E8803A', fontSize: 13, fontWeight: '700' },
  speedTrack: { height: 6, backgroundColor: '#2a2a38', borderRadius: 3, overflow: 'hidden' },
  speedFill: { height: '100%', backgroundColor: '#E8803A', borderRadius: 3 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 11, marginBottom: 7 },
  stopIcon: { fontSize: 16 },
  stopInfo: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopNote: { color: '#555', fontSize: 10, marginTop: 2 },
  stopPending: { color: '#555', fontSize: 9 },
  stopDone: { color: '#4BC28A', fontSize: 10 },
  addStopBtn: { backgroundColor: 'rgba(232,128,58,0.1)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.3)', borderRadius: 11, padding: 11, alignItems: 'center' },
  addStopText: { color: '#E8803A', fontSize: 12, fontWeight: '500' },
  endBtn: { marginTop: 12, padding: 14, borderRadius: 13, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  endBtnText: { color: '#555', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 10 },
  confirmSub: { color: '#555', fontSize: 13, marginBottom: 20 },
  iconBtn: { width: 40, height: 40, borderRadius: 11, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  iconBtnActive: { borderColor: '#E8803A', backgroundColor: 'rgba(232,128,58,0.15)' },
  iconBtnText: { fontSize: 18 },
  modalInput: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14, marginBottom: 14 },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 13, padding: 15, alignItems: 'center', marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  cancelBtn: { padding: 12, alignItems: 'center' },
  cancelText: { color: '#555', fontSize: 14 },
});