import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView,
} from 'react-native';
import { useParental } from '../context/ParentalContext';

type Tab = 'trip' | 'stops' | 'eta';

export default function ChildMapScreen() {
  const { trip } = useParental();
  const [activeTab, setActiveTab] = useState<Tab>('trip');

  if (!trip) return null;

  // In real app this would be the currently logged-in child
  const child = trip.children[0];
  const pendingStops = child.stops.filter(s => !s.completed);
  const latestStop = pendingStops[pendingStops.length - 1];

  const TABS: { key: Tab; label: string }[] = [
    { key: 'trip',  label: 'My trip' },
    { key: 'stops', label: 'Stops'   },
    { key: 'eta',   label: 'ETA'     },
  ];

  return (
    <SafeAreaView style={s.container}>

      {/* Mock map */}
      <View style={s.mapArea}>
        <View style={s.mapPlaceholder}>
          <Text style={s.mapIcon}>🗺️</Text>
          <Text style={s.mapText}>Live map</Text>
          <Text style={s.mapSub}>react-native-maps renders here</Text>
        </View>
        <View style={s.mapTopOverlay}>
          <View style={s.destPill}>
            <Text style={s.destText}>📍 {trip.destination}</Text>
          </View>
          <View style={s.childChip}>
            <Text style={s.childChipText}>👤 {child.name}</Text>
          </View>
        </View>
      </View>

      {/* Bottom sheet */}
      <View style={s.bottomSheet}>
        <View style={s.handle} />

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

          {/* Trip panel — shows latest parent notification */}
          {activeTab === 'trip' && (
            <View>
              {latestStop && (
                <View style={s.notifBanner}>
                  <Text style={s.notifIcon}>🔵</Text>
                  <View style={s.notifContent}>
                    <Text style={s.notifTitle}>Mom added a stop</Text>
                    <Text style={s.notifText}>
                      {latestStop.name}
                      {latestStop.message ? ` — "${latestStop.message}"` : ''}
                    </Text>
                  </View>
                </View>
              )}
              <View style={s.watchingCard}>
                <Text style={s.watchingText}>👁  Mom is watching your trip</Text>
              </View>
            </View>
          )}

          {/* Stops panel */}
          {activeTab === 'stops' && (
            <View>
              {child.stops.map(stop => (
                <View key={stop.id} style={[s.stopRow, stop.completed && { opacity: 0.4 }]}>
                  <Text style={s.stopIcon}>{stop.completed ? '✅' : stop.icon}</Text>
                  <View style={s.stopInfo}>
                    <Text style={[s.stopName, stop.completed && { textDecorationLine: 'line-through', color: '#555' }]}>
                      {stop.name}
                    </Text>
                    {stop.message ? (
                      <Text style={s.stopMsg}> {stop.message} </Text>
                    ) : null}
                    <Text style={s.stopBy}>Added by {stop.addedBy}</Text>
                  </View>
                  <View style={[s.stopTag, stop.type === 'required' ? s.tagRequired : s.tagSuggested]}>
                    <Text style={[s.stopTagText, { color: stop.type === 'required' ? '#5B8DD9' : '#E8803A' }]}>
                      {stop.type}
                    </Text>
                  </View>
                </View>
              ))}
              {/* Final destination */}
              <View style={s.stopRow}>
                <Text style={s.stopIcon}>🏁</Text>
                <View style={s.stopInfo}>
                  <Text style={s.stopName}>{trip.destination}</Text>
                  <Text style={s.stopBy}>Destination</Text>
                </View>
                <View style={[s.stopTag, s.tagRequired]}>
                  <Text style={[s.stopTagText, { color: '#5B8DD9' }]}>final</Text>
                </View>
              </View>
            </View>
          )}

          {/* ETA panel */}
          {activeTab === 'eta' && (
            <View>
              <View style={s.etaRow}>
                <View style={s.etaCard}>
                  <Text style={s.etaVal}>{child.eta}</Text>
                  <Text style={s.etaLbl}>
                    {pendingStops.length > 0 ? 'To next stop' : 'To destination'}
                  </Text>
                </View>
                <View style={s.etaCard}>
                  <Text style={s.etaVal}>{child.distanceToDestination}</Text>
                  <Text style={s.etaLbl}>Miles left</Text>
                </View>
              </View>
              <View style={[s.routeStatus, child.routeStatus === 'on route' ? s.routeOn : s.routeOff]}>
                <Text style={[s.routeText, { color: child.routeStatus === 'on route' ? '#4BC28A' : '#E8803A' }]}>
                  {child.routeStatus === 'on route' ? '✓ You are on route' : '⚠️ You are off route'}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  mapArea: { flex: 1, position: 'relative' },
  mapPlaceholder: { flex: 1, backgroundColor: '#1a1d24', alignItems: 'center', justifyContent: 'center', gap: 4 },
  mapIcon: { fontSize: 28 },
  mapText: { color: '#555', fontSize: 14, fontWeight: '600' },
  mapSub: { color: '#333', fontSize: 11 },
  mapTopOverlay: { position: 'absolute', top: 16, left: 12, right: 12, flexDirection: 'row', gap: 8 },
  destPill: { flex: 1, backgroundColor: 'rgba(18,18,24,0.9)', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  destText: { color: '#555', fontSize: 12 },
  childChip: { backgroundColor: 'rgba(75,194,138,0.9)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8 },
  childChipText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  bottomSheet: { backgroundColor: '#121217', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: 28, borderTopWidth: 1, borderTopColor: '#1e1e28' },
  handle: { width: 36, height: 4, backgroundColor: '#2a2a38', borderRadius: 2, alignSelf: 'center', marginBottom: 14 },
  tabRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#5B8DD9', borderColor: '#5B8DD9' },
  tabText: { color: '#555', fontSize: 11, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  notifBanner: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(91,141,217,0.1)', borderWidth: 1, borderColor: 'rgba(91,141,217,0.25)', borderRadius: 12, padding: 12, marginBottom: 10 },
  notifIcon: { fontSize: 18 },
  notifContent: { flex: 1 },
  notifTitle: { color: '#5B8DD9', fontSize: 12, fontWeight: '600', marginBottom: 3 },
  notifText: { color: '#aaa', fontSize: 11, lineHeight: 16 },
  watchingCard: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 12, alignItems: 'center' },
  watchingText: { color: '#555', fontSize: 11 },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 11, marginBottom: 7 },
  stopIcon: { fontSize: 16 },
  stopInfo: { flex: 1 },
  stopName: { color: '#ddd', fontSize: 12, fontWeight: '500' },
  stopMsg: { color: '#555', fontSize: 10, marginTop: 2, fontStyle: 'italic' },
  stopBy: { color: '#444', fontSize: 10, marginTop: 2 },
  stopTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
  tagRequired: { backgroundColor: 'rgba(91,141,217,0.15)' },
  tagSuggested: { backgroundColor: 'rgba(232,128,58,0.12)' },
  stopTagText: { fontSize: 9, fontWeight: '600' },
  etaRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  etaCard: { flex: 1, backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 11, padding: 14, alignItems: 'center' },
  etaVal: { color: '#fff', fontSize: 22, fontWeight: '800' },
  etaLbl: { color: '#555', fontSize: 10, marginTop: 3 },
  routeStatus: { borderRadius: 11, padding: 12, alignItems: 'center' },
  routeOn: { backgroundColor: 'rgba(75,194,138,0.1)', borderWidth: 1, borderColor: 'rgba(75,194,138,0.25)' },
  routeOff: { backgroundColor: 'rgba(232,128,58,0.08)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.25)' },
  routeText: { fontSize: 12, fontWeight: '600' },
});
