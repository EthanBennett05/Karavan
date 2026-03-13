import { createContext, useContext, useState } from 'react';

export type SoloStop = {
  id: string;
  icon: string;
  name: string;
  note: string;
  completed: boolean;
  distanceAhead?: string;
};

export type SoloSettings = {
  trackRoute: boolean;
  speedAlerts: boolean;
  shareLiveLink: boolean;
};

export type TripStats = {
  distanceCovered: string;
  distanceRemaining: string;
  driveTime: string;
  avgSpeed: string;
  topSpeed: string;
  currentSpeed: string;
  eta: string;
};

export type SoloTrip = {
  id: string;
  name: string;
  destination: string;
  stops: SoloStop[];
  settings: SoloSettings;
  stats: TripStats;
  status: 'active' | 'completed';
};

type SoloContextType = {
  trip: SoloTrip | null;
  createTrip: (name: string, destination: string, stops: Omit<SoloStop, 'id' | 'completed'>[], settings: SoloSettings) => void;
  addStop: (stop: Omit<SoloStop, 'id' | 'completed'>) => void;
  removeStop: (id: string) => void;
  completeStop: (id: string) => void;
  endTrip: () => void;
  clearTrip: () => void;
};

const SoloContext = createContext<SoloContextType | null>(null);

const MOCK_STATS: TripStats = {
  distanceCovered: '18 mi',
  distanceRemaining: '42 mi',
  driveTime: '24m',
  avgSpeed: '58 mph',
  topSpeed: '62 mph',
  currentSpeed: '62 mph',
  eta: '38 min',
};

export function SoloProvider({ children }: { children: React.ReactNode }) {
  const [trip, setTrip] = useState<SoloTrip | null>(null);

  const createTrip = (
    name: string,
    destination: string,
    stops: Omit<SoloStop, 'id' | 'completed'>[],
    settings: SoloSettings
  ) => {
    setTrip({
      id: Date.now().toString(),
      name: name || 'Solo Trip',
      destination,
      stops: stops.map((s, i) => ({ ...s, id: `stop-${i}`, completed: false })),
      settings,
      stats: MOCK_STATS,
      status: 'active',
    });
  };

  const addStop = (stop: Omit<SoloStop, 'id' | 'completed'>) => {
    if (!trip) return;
    setTrip({
      ...trip,
      stops: [...trip.stops, { ...stop, id: Date.now().toString(), completed: false }],
    });
  };

  const removeStop = (id: string) => {
    if (!trip) return;
    setTrip({ ...trip, stops: trip.stops.filter(s => s.id !== id) });
  };

  const completeStop = (id: string) => {
    if (!trip) return;
    setTrip({
      ...trip,
      stops: trip.stops.map(s => s.id === id ? { ...s, completed: true } : s),
    });
  };

  const endTrip = () => {
    if (!trip) return;
    setTrip({ ...trip, status: 'completed' });
  };

  const clearTrip = () => setTrip(null);

  return (
    <SoloContext.Provider value={{
      trip, createTrip, addStop, removeStop, completeStop, endTrip, clearTrip,
    }}>
      {children}
    </SoloContext.Provider>
  );
}

export const useSolo = () => {
  const ctx = useContext(SoloContext);
  if (!ctx) throw new Error('useSolo must be used within SoloProvider');
  return ctx;
};