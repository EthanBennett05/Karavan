import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  ScrollView, Modal, TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useParental, Child, ParentalStop } from '../context/ParentalContext';

type Tab = 'status' | 'stops' | 'alerts';

function ChildStatusCard({ child }: { child: Child }) {
  return (
    <View style={s.statusCard}>
      <View style={s.statusRow}>
        <View style={s.statusLeft}>
          <View style={[s.avatar, { backgroundColor: child.color }]}>
            <Text style={s.avatarText}>{child.name[0]}</Text>
          </View>
          <Text style={s.statusName}>{child.name}</Text>
        </View>
        <View style={[s.statusBadge, child.status === 'online' ? s.badgeOnline : s.badgeOffline]}>
          <Text style={[s.statusBadgeText, { color: child.status === 'online' ? '#4BC28A' : '#555' }]}>
            {child.status === 'online' ? '● Live' : '○ Offline'}
          </Text>
        </View>
      </View>
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{child.distanceToDestination}</Text>
          <Text style={s.statLbl}>From dest.</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={s.statVal}>{child.eta}</Text>
          <Text style={s.statLbl}>ETA</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: child.routeStatus === 'on route' ? '#4BC28A' : '#E8803A', fontSize: 12 }]}>
            {child.routeStatus}
          </Text>
          <Text style={s.statLbl}>Status</Text>
        </View>
      </View>
    </View>
  );
}

function StopRow({ stop, onRemove }: { stop: ParentalStop; onRemove: () => void }) {
  return (
    <View style={[s.stopRow, stop.completed && s.stopRowDone]}>
      <Text style={s.stopIcon}>{stop.completed ? '✅' : stop.icon}</Text>
      <View style={s.stopInfo}>
        <Text style={[s.stopName, stop.completed && { color: '#555', textDecorationLine: 'line-through' }]}>
          {stop.name}
        </Text>
        {stop.message ? <Text style={s.stopMsg}> {stop.message} </Text> : null}
      </View>
      <View style={s.stopRight}>
        <View style={[s.stopTag, stop.type === 'required' ? s.tagRequired : s.tagSuggested]}>
          <Text style={[s.stopTagText, { color: stop.type === 'required' ? '#5B8DD9' : '#E8803A' }]}>
            {stop.type}
          </Text>
        </View>
        {!stop.completed && (
          <TouchableOpacity onPress={onRemove}>
            <Text style={s.removeBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function ParentalMapScreen() {
  const router = useRouter();
  const { trip, addStopToChild, removeStop } = useParental();
  const [activeTab, setActiveTab] = useState<Tab>('status');
  const [showAddStop, setShowAddStop] = useState(false);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [stopName, setStopName] = useState('');
  const [stopMessage, setStopMessage] = useState('');
  const [stopIcon, setStopIcon] = useState('📍');
  const [stopType, setStopType] = useState<'required' | 'suggested'>('required');

  if (!trip) return null;

  const openAddStop = (child: Child) => {
    setSelectedChild(child);
    setShowAddStop(true);
  };

  const handleAddStop = () => {
    if (!selectedChild || !stopName.trim()) return;
    addStopToChild(selectedChild.uid, {
      icon: stopIcon,
      name: stopName,
      message: stopMessage,
      type: stopType,
      addedBy: 'You',
    });
    setStopName('');
    setStopMessage('');
    setShowAddStop(false);
  };

  const ICONS = ['📍', '⛽', '🍔', '☕', '🏥', '🏪', '🚻', '🛑'];
  const TABS: { key: Tab; label: string }[] = [
    { key: 'status', label: 'Status' },
    { key: 'stops',  label: 'Stops'  },
    { key: 'alerts', label: 'Alerts' },
  ];

  return (
    <SafeAreaView style={s.container}>

      {/* Mock map */}
      <View style={s.mapArea}>
        <View style={s.mapPlaceholder}>
          <Text style={s.mapPlaceholderIcon}>🗺️</Text>
          <Text style={s.mapPlaceholderText}>Live map</Text>
          <Text style={s.mapPlaceholderSub}>react-native-maps renders here</Text>
        </View>
        <View style={s.mapTopOverlay}>
          <View style={s.destPill}>
            <Text style={s.destText}>📍 {trip.destination}</Text>
          </View>
          <View style={s.parentChip}>
            <Text style={s.parentChipText}>👁 Watching</Text>
          </View>
        </View>
      </View>

      {/* Bottom sheet */}
      <View style={s.bottomSheet}>
        <View style={s.handle} />
        <View style={s.sheetHeader}>
          <Text style={s.sheetTitle}>{trip.name}</Text>
          <TouchableOpacity onPress={() => router.replace('./home')}>
            <Text style={s.endText}>End trip</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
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

        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 220 }}>

          {/* Status panel */}
          {activeTab === 'status' && trip.children.map(child => (
            <ChildStatusCard key={child.uid} child={child} />
          ))}

          {/* Stops panel */}
          {activeTab === 'stops' && (
            <View>
              {trip.children.map(child => (
                <View key={child.uid}>
                  <View style={s.childStopHeader}>
                    <View style={[s.smallDot, { backgroundColor: child.color }]} />
                    <Text style={s.childStopName}>{child.name} s stops</Text>
                  </View>
                  {child.stops.length === 0 && (
                    <Text style={s.emptyStops}>No stops assigned yet</Text>
                  )}
                  {child.stops.map(stop => (
                    <StopRow
                      key={stop.id}
                      stop={stop}
                      onRemove={() => removeStop(child.uid, stop.id)}
                    />
                  ))}
                  <TouchableOpacity style={s.addStopBtn} onPress={() => openAddStop(child)}>
                    <Text style={s.addStopText}>+ Add stop for {child.name}</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Alerts panel */}
          {activeTab === 'alerts' && (
            <View>
              <View style={s.alertCard}>
                <Text style={s.alertIcon}>⚠️</Text>
                <Text style={s.alertText}>Emma slowed significantly near Oak Ave</Text>
                <TouchableOpacity>
                  <Text style={s.alertAction}>View</Text>
                </TouchableOpacity>
              </View>
              <View style={s.emptyCard}>
                <Text style={s.emptyText}>No other alerts</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Add stop modal */}
      <Modal visible={showAddStop} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <Text style={s.modalTitle}>
              Add stop for {selectedChild?.name}
            </Text>

            <View style={s.infoBox}>
              <Text style={s.infoText}>
                This stop will appear on {selectedChild?.name} s map immediately with a notification.
              </Text>
            </View>

            {/* Icon picker */}
            <Text style={s.modalLabel}>Stop type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.iconRow}>
              {ICONS.map(icon => (
                <TouchableOpacity
                  key={icon}
                  style={[s.iconBtn, stopIcon === icon && s.iconBtnActive]}
                  onPress={() => setStopIcon(icon)}
                >
                  <Text style={s.iconBtnText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={s.modalLabel}>Location / name</Text>
            <TextInput
              style={s.modalInput}
              placeholder="e.g. Shell Station — 142 Main St"
              placeholderTextColor="#444"
              value={stopName}
              onChangeText={setStopName}
            />

            <Text style={s.modalLabel}>Message (optional)</Text>
            <TextInput
              style={s.modalInput}
              placeholder="e.g. Please fill up here 🙂"
              placeholderTextColor="#444"
              value={stopMessage}
              onChangeText={setStopMessage}
            />

            {/* Required vs Suggested */}
            <Text style={s.modalLabel}>Requirement</Text>
            <View style={s.typeRow}>
              <TouchableOpacity
                style={[s.typeBtn, stopType === 'required' && s.typeBtnActive]}
                onPress={() => setStopType('required')}
              >
                <Text style={[s.typeBtnTitle, stopType === 'required' && { color: '#5B8DD9' }]}>Required</Text>
                <Text style={s.typeBtnDesc}>Child must stop</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.typeBtn, stopType === 'suggested' && s.typeBtnActiveSuggested]}
                onPress={() => setStopType('suggested')}
              >
                <Text style={[s.typeBtnTitle, stopType === 'suggested' && { color: '#E8803A' }]}>Suggested</Text>
                <Text style={s.typeBtnDesc}>Child can skip</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[s.btnPrimary, !stopName.trim() && { opacity: 0.4 }]}
              onPress={handleAddStop}
              disabled={!stopName.trim()}
            >
              <Text style={s.btnPrimaryText}>Send stop to {selectedChild?.name} →</Text>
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
  mapArea: { flex: 1, position: 'relative' },
  mapPlaceholder: { flex: 1, backgroundColor: '#1a1d24', alignItems: 'center', justifyContent: 'center', gap: 4 },
  mapPlaceholderIcon: { fontSize: 28 },
  mapPlaceholderText: { color: '#555', fontSize: 14, fontWeight: '600' },
  mapPlaceholderSub: { color: '#333', fontSize: 11 },
  mapTopOverlay: { position: 'absolute', top: 16, left: 12, right: 12, flexDirection: 'row', gap: 8 },
  destPill: { flex: 1, backgroundColor: 'rgba(18,18,24,0.9)', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  destText: { color: '#555', fontSize: 12 },
  parentChip: { backgroundColor: 'rgba(91,141,217,0.9)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  parentChipText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottomSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 20, borderTopWidth: 1, borderTopColor: '#1e1e28' },
  handle: { width: 36, height: 4, backgroundColor: '#2a2a38', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  endText: { color: '#555', fontSize: 13 },
  tabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#5B8DD9', borderColor: '#5B8DD9' },
  tabText: { color: '#555', fontSize: 11, fontWeight: '500' },
  tabTextActive: { color: '#fff' },

  statusCard: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, marginBottom: 10 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  statusLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  statusName: { color: '#ddd', fontSize: 13, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeOnline: { backgroundColor: 'rgba(75,194,138,0.12)' },
  badgeOffline: { backgroundColor: '#1e1e28' },
  statusBadgeText: { fontSize: 11, fontWeight: '500' },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { color: '#fff', fontSize: 16, fontWeight: '800' },
  statLbl: { color: '#555', fontSize: 10, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: '#2a2a38' },

  childStopHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8, marginTop: 4 },
  smallDot: { width: 8, height: 8, borderRadius: 4 },
  childStopName: { color: '#aaa', fontSize: 11, fontWeight: '500' },
  emptyStops: { color: '#333', fontSize: 11, marginBottom: 8 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 11, marginBottom: 7 },
  stopRowDone: { opacity: 0.5 },
  stopIcon: { fontSize: 16 },
  stopInfo: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopMsg: { color: '#555', fontSize: 10, marginTop: 2, fontStyle: 'italic' },
  stopRight: { alignItems: 'flex-end', gap: 4 },
  stopTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  tagRequired: { backgroundColor: 'rgba(91,141,217,0.15)' },
  tagSuggested: { backgroundColor: 'rgba(232,128,58,0.12)' },
  stopTagText: { fontSize: 9, fontWeight: '600' },
  removeBtn: { color: '#333', fontSize: 12 },
  addStopBtn: { backgroundColor: 'rgba(91,141,217,0.1)', borderWidth: 1, borderColor: 'rgba(91,141,217,0.3)', borderRadius: 11, padding: 11, alignItems: 'center', marginBottom: 12 },
  addStopText: { color: '#5B8DD9', fontSize: 12, fontWeight: '500' },
  alertCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(232,128,58,0.08)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.25)', borderRadius: 11, padding: 12, marginBottom: 8 },
  alertIcon: { fontSize: 16 },
  alertText: { flex: 1, color: '#aaa', fontSize: 11 },
  alertAction: { color: '#E8803A', fontSize: 11, fontWeight: '600' },
  emptyCard: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 10, padding: 14, alignItems: 'center' },
  emptyText: { color: '#333', fontSize: 11 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800', marginBottom: 14 },
  infoBox: { backgroundColor: 'rgba(91,141,217,0.08)', borderWidth: 1, borderColor: 'rgba(91,141,217,0.2)', borderRadius: 11, padding: 12, marginBottom: 16 },
  infoText: { color: '#aaa', fontSize: 11, lineHeight: 16 },
  modalLabel: { color: '#5B8DD9', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 14 },
  iconRow: { marginBottom: 4 },
  iconBtn: { width: 40, height: 40, borderRadius: 11, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  iconBtnActive: { borderColor: '#5B8DD9', backgroundColor: 'rgba(91,141,217,0.15)' },
  iconBtnText: { fontSize: 18 },
  modalInput: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  typeBtn: { flex: 1, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 12, alignItems: 'center' },
  typeBtnActive: { borderColor: '#5B8DD9', backgroundColor: 'rgba(91,141,217,0.12)' },
  typeBtnActiveSuggested: { borderColor: '#E8803A', backgroundColor: 'rgba(232,128,58,0.1)' },
  typeBtnTitle: { color: '#555', fontSize: 12, fontWeight: '600', marginBottom: 2 },
  typeBtnDesc: { color: '#333', fontSize: 10 },
  btnPrimary: { backgroundColor: '#5B8DD9', borderRadius: 13, padding: 15, alignItems: 'center', marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  cancelBtn: { padding: 12, alignItems: 'center' },
  cancelText: { color: '#555', fontSize: 14 },
});