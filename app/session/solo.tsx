import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Switch, Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSolo, SoloSettings, SoloStop } from '../context/SoloContext';

const STOP_ICONS = ['📍', '⛽', '🍔', '☕', '🏥', '🏪', '🚻', '🛑'];

export default function SoloSetupScreen() {
  const router = useRouter();
  const { createTrip } = useSolo();

  const [tripName, setTripName] = useState('');
  const [destination, setDestination] = useState('');
  const [stops, setStops] = useState<Omit<SoloStop, 'id' | 'completed'>[]>([
    { icon: '⛽', name: 'Shell — Exit 42', note: 'Fuel up' },
  ]);
  const [settings, setSettings] = useState<SoloSettings>({
    trackRoute: true,
    speedAlerts: false,
    shareLiveLink: true,
  });
  const [showAddStop, setShowAddStop] = useState(false);
  const [newStopIcon, setNewStopIcon] = useState('📍');
  const [newStopName, setNewStopName] = useState('');
  const [newStopNote, setNewStopNote] = useState('');

  const toggle = (key: keyof SoloSettings) =>
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleAddStop = () => {
    if (!newStopName.trim()) return;
    setStops(prev => [...prev, { icon: newStopIcon, name: newStopName, note: newStopNote }]);
    setNewStopName('');
    setNewStopNote('');
    setShowAddStop(false);
  };

  const handleStart = () => {
    if (!destination.trim()) return;
    createTrip(tripName, destination, stops, settings);
    router.push('./session/solo-map');
  };

  const SETTINGS_OPTIONS = [
    { key: 'trackRoute'    as keyof SoloSettings, title: 'Track my route',   desc: 'Save a breadcrumb trail'        },
    { key: 'speedAlerts'   as keyof SoloSettings, title: 'Speed alerts',      desc: 'Notify if over speed limit'    },
    { key: 'shareLiveLink' as keyof SoloSettings, title: 'Share live link',   desc: 'Let someone follow along'      },
  ];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={s.title}>Solo Trip</Text>
        <Text style={s.sub}>Just you and the road.</Text>

        <Text style={s.label}>Destination</Text>
        <TextInput
          style={[s.input, !destination && s.inputRequired]}
          placeholder="Where are you headed?"
          placeholderTextColor="#444"
          value={destination}
          onChangeText={setDestination}
        />

        <Text style={s.label}>Trip name (optional)</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. Weekend drive"
          placeholderTextColor="#444"
          value={tripName}
          onChangeText={setTripName}
        />

        <Text style={s.label}>Planned stops</Text>
        {stops.map((stop, i) => (
          <View key={i} style={s.stopRow}>
            <Text style={s.stopIcon}>{stop.icon}</Text>
            <View style={s.stopInfo}>
              <Text style={s.stopName}>{stop.name}</Text>
              {stop.note ? <Text style={s.stopNote}>{stop.note}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => setStops(prev => prev.filter((_, j) => j !== i))}>
              <Text style={s.removeBtn}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity style={s.addStopBtn} onPress={() => setShowAddStop(true)}>
          <Text style={s.addStopText}>+ Add a stop</Text>
        </TouchableOpacity>

        <Text style={s.label}>Settings</Text>
        {SETTINGS_OPTIONS.map(opt => (
          <View key={opt.key} style={s.settingRow}>
            <View style={s.settingText}>
              <Text style={s.settingTitle}>{opt.title}</Text>
              <Text style={s.settingDesc}>{opt.desc}</Text>
            </View>
            <Switch
              value={settings[opt.key]}
              onValueChange={() => toggle(opt.key)}
              trackColor={{ false: '#2a2a38', true: '#E8803A' }}
              thumbColor="#fff"
            />
          </View>
        ))}

        <TouchableOpacity
          style={[s.btnPrimary, !destination.trim() && { opacity: 0.4 }]}
          onPress={handleStart}
          disabled={!destination.trim()}
        >
          <Text style={s.btnPrimaryText}>Start trip →</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Add stop modal */}
      <Modal visible={showAddStop} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <Text style={s.modalTitle}>Add a stop</Text>

            <Text style={s.modalLabel}>Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              {STOP_ICONS.map(icon => (
                <TouchableOpacity
                  key={icon}
                  style={[s.iconBtn, newStopIcon === icon && s.iconBtnActive]}
                  onPress={() => setNewStopIcon(icon)}
                >
                  <Text style={s.iconBtnText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={s.modalLabel}>Name / location</Text>
            <TextInput
              style={s.modalInput}
              placeholder="e.g. Dutch Bros — Hwy 70"
              placeholderTextColor="#444"
              value={newStopName}
              onChangeText={setNewStopName}
            />

            <Text style={s.modalLabel}>Note (optional)</Text>
            <TextInput
              style={s.modalInput}
              placeholder="e.g. Coffee and stretch"
              placeholderTextColor="#444"
              value={newStopNote}
              onChangeText={setNewStopNote}
            />

            <TouchableOpacity
              style={[s.btnPrimary, !newStopName.trim() && { opacity: 0.4 }]}
              onPress={handleAddStop}
              disabled={!newStopName.trim()}
            >
              <Text style={s.btnPrimaryText}>Add stop</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.cancelBtn} onPress={() => setShowAddStop(false)}>
              <Text style={s.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 48 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#E8803A', fontSize: 14 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 6 },
  sub: { color: '#555', fontSize: 13, marginBottom: 24 },
  label: { color: '#E8803A', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14 },
  inputRequired: { borderColor: 'rgba(232,128,58,0.4)' },
  stopRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 11, marginBottom: 7, gap: 10 },
  stopIcon: { fontSize: 16 },
  stopInfo: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopNote: { color: '#555', fontSize: 10, marginTop: 2 },
  removeBtn: { color: '#333', fontSize: 13 },
  addStopBtn: { backgroundColor: 'rgba(232,128,58,0.1)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.3)', borderRadius: 11, padding: 12, alignItems: 'center' },
  addStopText: { color: '#E8803A', fontSize: 13, fontWeight: '500' },
  settingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, marginBottom: 8, gap: 12 },
  settingText: { flex: 1 },
  settingTitle: { color: '#ddd', fontSize: 13, fontWeight: '500', marginBottom: 2 },
  settingDesc: { color: '#555', fontSize: 11 },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24 },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 14 },
  modalLabel: { color: '#E8803A', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 14 },
  iconBtn: { width: 40, height: 40, borderRadius: 11, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  iconBtnActive: { borderColor: '#E8803A', backgroundColor: 'rgba(232,128,58,0.15)' },
  iconBtnText: { fontSize: 18 },
  modalInput: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14 },
  cancelBtn: { padding: 12, alignItems: 'center' },
  cancelText: { color: '#555', fontSize: 14 },
});