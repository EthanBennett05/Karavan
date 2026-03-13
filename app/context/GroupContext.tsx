import { createContext, useContext, useState } from 'react';

export type Role = 'admin' | 'member';

export type Member = {
  uid: string;
  name: string;
  color: string;
  role: Role;
  distance: string | null;
};

export type Stop = {
  id: string;
  icon: string;
  name: string;
  votes: number;
  suggestedBy: string;
};

export type GroupSettings = {
  allowMultipleAdmins: boolean;
  membersCanSuggestStops: boolean;
  showETAToAll: boolean;
  alertWhenBehind: boolean;
};

export type Group = {
  id: string;
  name: string;
  code: string;
  members: Member[];
  stops: Stop[];
  settings: GroupSettings;
  destination: string;
};

type GroupContextType = {
  group: Group | null;
  createGroup: (name: string, settings: GroupSettings) => void;
  promoteToAdmin: (uid: string) => void;
  demoteToMember: (uid: string) => void;
  suggestStop: (stop: Omit<Stop, 'id' | 'votes'>) => void;
  voteForStop: (stopId: string) => void;
  updateSettings: (settings: Partial<GroupSettings>) => void;
  currentUserRole: Role | null;
};

const GroupContext = createContext<GroupContextType | null>(null);

const MOCK_MEMBERS: Member[] = [
  { uid: 'mock-uid-002', name: 'Alex', color: '#4A90D9', role: 'member', distance: '0.8 mi' },
  { uid: 'mock-uid-003', name: 'Sam',  color: '#4BC28A', role: 'member', distance: '1.4 mi' },
  { uid: 'mock-uid-004', name: 'Mia',  color: '#9B6FD4', role: 'member', distance: '2.1 mi' },
];

const MOCK_STOPS: Stop[] = [
  { id: 's1', icon: '⛽', name: 'Shell Station — Exit 42', votes: 3, suggestedBy: 'Alex' },
  { id: 's2', icon: '🍔', name: 'In-N-Out Burger',         votes: 2, suggestedBy: 'Sam'  },
];

export function GroupProvider({ children }: { children: React.ReactNode }) {
  const [group, setGroup] = useState<Group | null>(null);

  const createGroup = (name: string, settings: GroupSettings) => {
    setGroup({
      id: 'group-001',
      name,
      code: 'KRV·482',
      destination: 'Downtown Hotel',
      settings,
      stops: MOCK_STOPS,
      members: [
        { uid: 'mock-uid-123', name: 'You', color: '#E8803A', role: 'admin', distance: null },
        ...MOCK_MEMBERS,
      ],
    });
  };

  const promoteToAdmin = (uid: string) => {
    if (!group) return;
    setGroup({
      ...group,
      members: group.members.map(m =>
        m.uid === uid ? { ...m, role: 'admin' } : m
      ),
    });
  };

  const demoteToMember = (uid: string) => {
    if (!group) return;
    setGroup({
      ...group,
      members: group.members.map(m =>
        m.uid === uid ? { ...m, role: 'member' } : m
      ),
    });
  };

  const suggestStop = (stop: Omit<Stop, 'id' | 'votes'>) => {
    if (!group) return;
    setGroup({
      ...group,
      stops: [...group.stops, { ...stop, id: Date.now().toString(), votes: 1 }],
    });
  };

  const voteForStop = (stopId: string) => {
    if (!group) return;
    setGroup({
      ...group,
      stops: group.stops.map(s =>
        s.id === stopId ? { ...s, votes: s.votes + 1 } : s
      ),
    });
  };

  const updateSettings = (settings: Partial<GroupSettings>) => {
    if (!group) return;
    setGroup({ ...group, settings: { ...group.settings, ...settings } });
  };

  const currentUserRole: Role | null =
    group?.members.find(m => m.uid === 'mock-uid-123')?.role ?? null;

  return (
    <GroupContext.Provider value={{
      group, createGroup, promoteToAdmin, demoteToMember,
      suggestStop, voteForStop, updateSettings, currentUserRole,
    }}>
      {children}
    </GroupContext.Provider>
  );
}

export const useGroup = () => {
  const ctx = useContext(GroupContext);
  if (!ctx) throw new Error('useGroup must be used within GroupProvider');
  return ctx;
};