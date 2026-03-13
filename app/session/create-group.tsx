import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGroup, GroupSettings } from '../context/GroupContext';

export default function CreateGroupScreen() {
  const router = useRouter();
  const { createGroup } = useGroup();

  const [groupName, setGroupName] = useState('');
  const [settings, setSettings] = useState<GroupSettings>({
    allowMultipleAdmins: true,
    membersCanSuggestStops: true,
    showETAToAll: true,
    alertWhenBehind: false,
  });

  const toggle = (key: keyof GroupSettings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCreate = () => {
    createGroup(groupName || 'My Group Trip', settings);
    router.push('./session/group-lobby');
  };

  const SETTINGS_OPTIONS = [
    {
      key: 'allowMultipleAdmins' as keyof GroupSettings,
      title: 'Allow multiple admins',
      desc: 'You can promote members to admin',
    },
    {
      key: 'membersCanSuggestStops' as keyof GroupSettings,
      title: 'Members can suggest stops',
      desc: 'Non-admins can vote on detours',
    },
    {
      key: 'showETAToAll' as keyof GroupSettings,
      title: 'Show ETA to all members',
      desc: 'Everyone sees arrival estimates',
    },
    {
      key: 'alertWhenBehind' as keyof GroupSettings,
      title: 'Alert when member falls behind',
      desc: 'Notify group if gap exceeds 2 mi',
    },
  ];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={s.title}>Create Group Trip</Text>
        <Text style={s.sub}>Set up your Karavan and invite your crew.</Text>

        {/* Group name */}
        <Text style={s.label}>Group name</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. Weekend Road Trip"
          placeholderTextColor="#444"
          value={groupName}
          onChangeText={setGroupName}
        />

        {/* Session code */}
        <Text style={s.label}>Your session code</Text>
        <View style={s.codeBadge}>
          <Text style={s.codeVal}>KRV·482</Text>
          <Text style={s.codeHint}>Share this with your group to join</Text>
        </View>

        {/* Settings */}
        <Text style={s.label}>Group settings</Text>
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

        <TouchableOpacity style={s.btnPrimary} onPress={handleCreate}>
          <Text style={s.btnPrimaryText}>Create & open lobby →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e0e14' },
  scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 48 },
  backBtn: { marginBottom: 20 },
  backText: { color: '#E8803A', fontSize: 14 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginBottom: 6 },
  sub: { color: '#555', fontSize: 13, marginBottom: 28 },
  label: { color: '#E8803A', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8, marginTop: 20 },
  input: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, color: '#fff', fontSize: 14 },
  codeBadge: { backgroundColor: 'rgba(232,128,58,0.08)', borderWidth: 1, borderColor: 'rgba(232,128,58,0.25)', borderRadius: 13, padding: 18, alignItems: 'center' },
  codeVal: { color: '#E8803A', fontSize: 30, fontWeight: '800', letterSpacing: 6 },
  codeHint: { color: '#555', fontSize: 11, marginTop: 4 },
  settingRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 13, padding: 14, marginBottom: 8, gap: 12 },
  settingText: { flex: 1 },
  settingTitle: { color: '#ddd', fontSize: 13, fontWeight: '500', marginBottom: 2 },
  settingDesc: { color: '#555', fontSize: 11 },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24 },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});