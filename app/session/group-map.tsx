import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, TextInput, Modal,
} from 'react-native';
import { useGroup } from '../context/GroupContext';
import { useRouter } from 'expo-router';
import { useLocation } from '../../hooks/useLocation';
import KaravanMap, { MapMember } from '../../components/KaravanMap';

type Tab = 'members' | 'stops' | 'eta';

export default function GroupMapScreen() {
  const { group, currentUserRole, voteForStop, suggestStop } = useGroup();
  const router = useRouter();
  const { coords } = useLocation();

  const [activeTab, setActiveTab] = useState<Tab>('members');
  const [showSuggestModal, setShowSuggestModal] = useState(false);
  const [stopName, setStopName] = useState('');
  const [stopIcon, setStopIcon] = useState('📍');

  if (!group) return null;

  const isAdmin = currentUserRole === 'admin';

  // Build map members from group — defined at component level, not inside a handler
  const mapMembers: MapMember[] = group.members
    .filter(m => m.uid !== 'mock-uid-123')
    .map((m, i) => ({
      uid: m.uid,
      name: m.name,
      color: m.color,
      lat: (coords?.lat ?? 35.6762) + (i + 1) * 0.008,
      lng: (coords?.lng ?? 139.6503) + (i + 1) * 0.008,
    }));

  const handleSuggestStop = () => {
    if (!stopName.trim()) return;
    suggestStop({ icon: stopIcon, name: stopName, suggestedBy: 'You' });
    setStopName('');
    setShowSuggestModal(false);
  };

  return (
    <SafeAreaView style={s.container}>

      {/* ── MAP AREA ── */}
      <View style={s.mapArea}>
        {coords ? (
          <KaravanMap
            userLat={coords.lat}
            userLng={coords.lng}
            members={mapMembers}
          />
        ) : (
          <View style={s.mapPlaceholder}>
            <Text style={s.mapPlaceholderText}>Getting location...</Text>
          </View>
        )}

        {/* Top overlay — sits above the map */}
        <View style={s.mapTopOverlay}>
          <View style={s.destinationPill}>
            <Text style={s.destinationText}>📍 {group.destination}</Text>
          </View>
          {isAdmin && (
            <View style={s.adminChip}>
              <Text style={s.adminChipText}>★ Admin</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── BOTTOM SHEET ── */}
      <View style={s.bottomSheet}>
        <View style={s.handle} />

        <View style={s.sheetHeader}>
          <Text style={s.sheetTitle}>{group.name}</Text>
          <View style={s.sessionCodeBadge}>
            <Text style={s.sessionCodeText}>{group.code}</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={s.tabRow}>
          {([
            { key: 'members', label: 'Members' },
            { key: 'stops',   label: isAdmin ? 'Stops' : 'Suggest stop' },
            { key: 'eta',     label: 'ETA' },
          ] as { key: Tab; label: string }[]).map(tab => (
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

        {/* Members panel */}
        {activeTab === 'members' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow}>
            {group.members.map(m => (
              <View key={m.uid} style={s.chip}>
                <View style={[s.chipDot, { backgroundColor: m.color }]} />
                <Text style={s.chipName}>
                  {m.name}{m.role === 'admin' ? ' ★' : ''}
                </Text>
                {m.distance && <Text style={s.chipDist}>{m.distance}</Text>}
              </View>
            ))}
          </ScrollView>
        )}

        {/* Stops panel */}
        {activeTab === 'stops' && (
          <View>
            {group.stops
              .sort((a, b) => b.votes - a.votes)
              .map(stop => (
                <TouchableOpacity
                  key={stop.id}
                  style={s.stopRow}
                  onPress={() => voteForStop(stop.id)}
                  activeOpacity={0.7}
                >
                  <Text style={s.stopIcon}>{stop.icon}</Text>
                  <View style={s.stopText}>
                    <Text style={s.stopName}>{stop.name}</Text>
                    <Text style={s.stopSuggested}>suggested by {stop.suggestedBy}</Text>
                  </View>
                  <Text style={s.stopVotes}>▲ {stop.votes}</Text>
                </TouchableOpacity>
              ))}
            {group.settings.membersCanSuggestStops && (
              <TouchableOpacity
                style={s.suggestBtn}
                onPress={() => setShowSuggestModal(true)}
              >
                <Text style={s.suggestBtnText}>+ Suggest a stop</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ETA panel */}
        {activeTab === 'eta' && (
          <View>
            <View style={s.etaRow}>
              <View style={s.etaCard}>
                <Text style={s.etaVal}>47m</Text>
                <Text style={s.etaLabel}>Your ETA</Text>
              </View>
              <View style={s.etaCard}>
                <Text style={s.etaVal}>52m</Text>
                <Text style={s.etaLabel}>Group ETA</Text>
              </View>
            </View>
            {group.settings.alertWhenBehind && (
              <View style={s.alertRow}>
                <Text style={s.alertText}>⚠️  Sam is 1.4 mi behind the group</Text>
              </View>
            )}
          </View>
        )}

        {/* Admin only: end trip */}
        {isAdmin && (
          <TouchableOpacity
            style={s.endBtn}
            onPress={() => router.replace('./home')}
          >
            <Text style={s.endBtnText}>End trip</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── SUGGEST STOP MODAL ── */}
      <Modal visible={showSuggestModal} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <Text style={s.modalTitle}>Suggest a stop</Text>
            <View style={s.iconRow}>
              {['📍', '⛽', '🍔', '☕', '🏪', '🚻'].map(icon => (
                <TouchableOpacity
                  key={icon}
                  style={[s.iconBtn, stopIcon === icon && s.iconBtnActive]}
                  onPress={() => setStopIcon(icon)}
                >
                  <Text style={s.iconBtnText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={s.modalInput}
              placeholder="Stop name or address"
              placeholderTextColor="#444"
              value={stopName}
              onChangeText={setStopName}
            />
            <TouchableOpacity
              style={[s.btnPrimary, !stopName.trim() && { opacity: 0.4 }]}
              onPress={handleSuggestStop}
              disabled={!stopName.trim()}
            >
              <Text style={s.btnPrimaryText}>Submit suggestion</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.modalCancel}
              onPress={() => setShowSuggestModal(false)}
            >
              <Text style={s.modalCancelText}>Cancel</Text>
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
  mapPlaceholder: { flex: 1, backgroundColor: '#1a1d24', alignItems: 'center', justifyContent: 'center' },
  mapPlaceholderText: { color: '#555', fontSize: 14 },
  mapTopOverlay: { position: 'absolute', top: 16, left: 12, right: 12, flexDirection: 'row', gap: 8 },
  destinationPill: { flex: 1, backgroundColor: 'rgba(18,18,24,0.9)', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  destinationText: { color: '#555', fontSize: 12 },
  adminChip: { backgroundColor: 'rgba(232,128,58,0.9)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  adminChipText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottomSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 28, borderTopWidth: 1, borderTopColor: '#1e1e28' },
  handle: { width: 36, height: 4, backgroundColor: '#2a2a38', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  sessionCodeBadge: { backgroundColor: 'rgba(232,128,58,0.12)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  sessionCodeText: { color: '#E8803A', fontSize: 11, fontWeight: '600' },
  tabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#E8803A', borderColor: '#E8803A' },
  tabText: { color: '#555', fontSize: 11, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  chipRow: { marginBottom: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, marginRight: 6 },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  chipName: { color: '#aaa', fontSize: 11 },
  chipDist: { color: '#555', fontSize: 10 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 11, marginBottom: 7 },
  stopIcon: { fontSize: 16 },
  stopText: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopSuggested: { color: '#555', fontSize: 10, marginTop: 1 },
  stopVotes: { color: '#E8803A', fontSize: 11, fontWeight: '600' },
  suggestBtn: { backgroundColor: 'rgba(232,128,58,0.1)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.3)', borderRadius: 11, padding: 12, alignItems: 'center', marginTop: 4 },
  suggestBtnText: { color: '#E8803A', fontSize: 13, fontWeight: '500' },
  etaRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  etaCard: { flex: 1, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 14, alignItems: 'center' },
  etaVal: { color: '#fff', fontSize: 24, fontWeight: '800' },
  etaLabel: { color: '#555', fontSize: 10, marginTop: 3 },
  alertRow: { backgroundColor: 'rgba(232,128,58,0.08)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.2)', borderRadius: 10, padding: 10 },
  alertText: { color: '#aaa', fontSize: 11 },
  endBtn: { marginTop: 14, padding: 14, borderRadius: 13, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  endBtnText: { color: '#555', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 16 },
  iconRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center', justifyContent: 'center' },
  iconBtnActive: { borderColor: '#E8803A', backgroundColor: 'rgba(232,128,58,0.15)' },
  iconBtnText: { fontSize: 18 },
  modalInput: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14, marginBottom: 14 },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 13, padding: 15, alignItems: 'center', marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  modalCancel: { padding: 12, alignItems: 'center' },
  modalCancelText: { color: '#555', fontSize: 14 },
});