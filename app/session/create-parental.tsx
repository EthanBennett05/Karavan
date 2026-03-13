import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useParental, ParentalSettings } from '../context/ParentalContext';

export default function CreateParentalScreen() {
  const router = useRouter();
  const { createTrip } = useParental();

  const [tripName, setTripName] = useState('');
  const [destination, setDestination] = useState('');
  const [settings, setSettings] = useState<ParentalSettings>({
    requireAssignedStops: true,
    alertIfOffRoute: true,
    shareParentLocation: false,
    alertOnArrival: true,
  });

  const toggle = (key: keyof ParentalSettings) =>
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));

  const handleCreate = () => {
    createTrip(tripName || "Child's Trip", destination || 'Destination', settings);
    router.push('./session/parental-map');
  };

  const SETTINGS = [
    { key: 'requireAssignedStops' as keyof ParentalSettings, title: 'Require stops I assign', desc: 'Child must check in at your stops' },
    { key: 'alertIfOffRoute'      as keyof ParentalSettings, title: 'Alert if off-route',      desc: 'Notify me if child deviates'      },
    { key: 'shareParentLocation'  as keyof ParentalSettings, title: 'Share my location',        desc: 'Child can see where you are'      },
    { key: 'alertOnArrival'       as keyof ParentalSettings, title: 'Alert on arrival',          desc: 'Notify me when child arrives'     },
  ];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={s.title}>Parental Trip</Text>
        {/* <Text style={s.sub}>Set a destination and monitor your child's journey.</Text> */}

        <Text style={s.label}>Trip name</Text>
        <TextInput
          style={s.input} placeholder="e.g. Emma's School Run"
          placeholderTextColor="#444" value={tripName} onChangeText={setTripName}
        />

        <Text style={s.label}>Destination</Text>
        <TextInput
          style={s.input} placeholder="e.g. Lincoln High School"
          placeholderTextColor="#444" value={destination} onChangeText={setDestination}
        />

        {/* Children */}
        <Text style={s.label}>Children on this trip</Text>
        <View style={s.childCard}>
          <View style={[s.childAvatar, { backgroundColor: '#4BC28A' }]}>
            <Text style={s.childAvatarText}>E</Text>
          </View>
          <View style={s.childInfo}>
            <Text style={s.childName}>Emma</Text>
            <Text style={s.childStatus}>Invite sent · emma@example.com</Text>
          </View>
          <Text style={s.checkmark}>✓</Text>
        </View>
        <TouchableOpacity style={s.addChildBtn}>
          <Text style={s.addChildText}>+ Add another child</Text>
        </TouchableOpacity>

        {/* Settings */}
        <Text style={s.label}>Parental settings</Text>
        {SETTINGS.map(opt => (
          <View key={opt.key} style={s.settingRow}>
            <View style={s.settingText}>
              <Text style={s.settingTitle}>{opt.title}</Text>
              <Text style={s.settingDesc}>{opt.desc}</Text>
            </View>
            <Switch
              value={settings[opt.key]}
              onValueChange={() => toggle(opt.key)}
              trackColor={{ false: '#2a2a38', true: '#5B8DD9' }}
              thumbColor="#fff"
            />
          </View>
        ))}

        <TouchableOpacity style={s.btnPrimary} onPress={handleCreate}>
          <Text style={s.btnPrimaryText}>Start monitoring →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 48 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#5B8DD9', fontSize: 14 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 6 },
  sub: { color: '#555', fontSize: 13, marginBottom: 24 },
  label: { color: '#5B8DD9', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14 },
  childCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 12, gap: 10, marginBottom: 8 },
  childAvatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  childAvatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  childInfo: { flex: 1 },
  childName: { color: '#ddd', fontSize: 13, fontWeight: '500' },
  childStatus: { color: '#555', fontSize: 11, marginTop: 2 },
  checkmark: { color: '#4BC28A', fontSize: 14 },
  addChildBtn: { backgroundColor: 'rgba(91,141,217,0.08)', borderWidth: 1, borderColor: 'rgba(91,141,217,0.3)', borderStyle: 'dashed', borderRadius: 13, padding: 14, alignItems: 'center' },
  addChildText: { color: '#5B8DD9', fontSize: 13 },
  settingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, marginBottom: 8, gap: 12 },
  settingText: { flex: 1 },
  settingTitle: { color: '#ddd', fontSize: 13, fontWeight: '500', marginBottom: 2 },
  settingDesc: { color: '#555', fontSize: 11 },
  btnPrimary: { backgroundColor: '#5B8DD9', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24 },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});