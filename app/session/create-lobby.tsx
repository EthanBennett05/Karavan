import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { useGroup, Member } from '../context/GroupContext';

function MemberRow({ member, isCurrentUser, onPromote, onDemote, allowMultipleAdmins }: {
  member: Member;
  isCurrentUser: boolean;
  onPromote: () => void;
  onDemote: () => void;
  allowMultipleAdmins: boolean;
}) {
  return (
    <View style={s.memberRow}>
      <View style={[s.avatar, { backgroundColor: member.color }]}>
        <Text style={s.avatarText}>{member.name[0]}</Text>
      </View>
      <Text style={s.memberName}>
        {member.name}{isCurrentUser ? ' (you)' : ''}
      </Text>
      <View style={[s.badge, member.role === 'admin' ? s.badgeAdmin : s.badgeMember]}>
        <Text style={[s.badgeText, member.role === 'admin' ? s.badgeAdminText : s.badgeMemberText]}>
          {member.role === 'admin' ? '★ Admin' : 'Member'}
        </Text>
      </View>
      {!isCurrentUser && allowMultipleAdmins && (
        member.role === 'member' ? (
          <TouchableOpacity onPress={onPromote}>
            <Text style={s.actionBtn}>Promote</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={onDemote}>
            <Text style={[s.actionBtn, { color: '#E8803A' }]}>Demote</Text>
          </TouchableOpacity>
        )
      )}
    </View>
  );
}

export default function GroupLobbyScreen() {
  const router = useRouter();
  const { group, promoteToAdmin, demoteToMember } = useGroup();

  if (!group) return null;

  const handleShare = () => {
    Share.share({ message: `Join my Karavan! Code: ${group.code}` });
  };

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={s.title}>{group.name}</Text>

        {/* Code display */}
        <View style={s.codeBox}>
          <Text style={s.codeHint}>Waiting for members to join</Text>
          <Text style={s.codeVal}>{group.code}</Text>
        </View>

        {/* Members */}
        <Text style={s.label}>Members ({group.members.length})</Text>
        {group.members.map(member => (
          <MemberRow
            key={member.uid}
            member={member}
            isCurrentUser={member.uid === 'mock-uid-123'}
            onPromote={() => promoteToAdmin(member.uid)}
            onDemote={() => demoteToMember(member.uid)}
            allowMultipleAdmins={group.settings.allowMultipleAdmins}
          />
        ))}

        <TouchableOpacity style={s.btnPrimary} onPress={() => router.replace('./session/group-map')}>
          <Text style={s.btnPrimaryText}>Start trip →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.btnGhost} onPress={handleShare}>
          <Text style={s.btnGhostText}>Share invite link</Text>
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
  title: { color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 16 },
  codeBox: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 14, padding: 18, alignItems: 'center', marginBottom: 24 },
  codeHint: { color: '#555', fontSize: 11, marginBottom: 6 },
  codeVal: { color: '#E8803A', fontSize: 28, fontWeight: '800', letterSpacing: 5 },
  label: { color: '#E8803A', fontSize: 10, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 12, padding: 12, marginBottom: 8, gap: 10 },
  avatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  memberName: { flex: 1, color: '#ddd', fontSize: 13 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeAdmin: { backgroundColor: 'rgba(232,128,58,0.15)' },
  badgeMember: { backgroundColor: '#1e1e28', borderWidth: 1, borderColor: '#2a2a38' },
  badgeText: { fontSize: 10, fontWeight: '600' },
  badgeAdminText: { color: '#E8803A' },
  badgeMemberText: { color: '#555' },
  actionBtn: { color: '#555', fontSize: 11, textDecorationLine: 'underline' },
  btnPrimary: { backgroundColor: '#E8803A', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 20, marginBottom: 10 },
  btnPrimaryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnGhost: { backgroundColor: '#1a1a24', borderWidth: 1, borderColor: '#2a2a38', borderRadius: 14, padding: 16, alignItems: 'center' },
  btnGhostText: { color: '#aaa', fontSize: 15 },
});