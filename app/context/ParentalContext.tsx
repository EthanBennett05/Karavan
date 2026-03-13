import { createContext, useContext, useState } from 'react';

export type ParentalStop = {
  id: string;
  icon: string;
  name: string;
  message: string;
  type: 'required' | 'suggested';
  completed: boolean;
  addedBy: string;
};

export type Child = {
  uid: string;
  name: string;
  color: string;
  email: string;
  status: 'online' | 'offline';
  distanceToDestination: string;
  eta: string;
  routeStatus: 'on route' | 'off route' | 'arrived';
  stops: ParentalStop[];
};

export type ParentalSettings = {
  requireAssignedStops: boolean;
  alertIfOffRoute: boolean;
  shareParentLocation: boolean;
  alertOnArrival: boolean;
};

export type ParentalTrip = {
  id: string;
  name: string;
  destination: string;
  children: Child[];
  settings: ParentalSettings;
};

type ParentalContextType = {
  trip: ParentalTrip | null;
  createTrip: (name: string, destination: string, settings: ParentalSettings) => void;
  addStopToChild: (childUid: string, stop: Omit<ParentalStop, 'id' | 'completed'>) => void;
  removeStop: (childUid: string, stopId: string) => void;
  markStopComplete: (childUid: string, stopId: string) => void;
  updateSettings: (settings: Partial<ParentalSettings>) => void;
  isParent: boolean;
};

const ParentalContext = createContext<ParentalContextType | null>(null);

const MOCK_CHILDREN: Child[] = [
  {
    uid: 'child-001',
    name: 'Emma',
    color: '#4BC28A',
    email: 'emma@example.com',
    status: 'online',
    distanceToDestination: '1.2 mi',
    eta: '8 min',
    routeStatus: 'on route',
    stops: [
      {
        id: 'stop-001',
        icon: '⛽',
        name: 'Shell Station — 142 Main St',
        message: 'Please fill up the tank here 🙂',
        type: 'required',
        completed: false,
        addedBy: 'Mom',
      },
    ],
  },
];

export function ParentalProvider({ children }: { children: React.ReactNode }) {
  const [trip, setTrip] = useState<ParentalTrip | null>(null);
  const [isParent] = useState(true); // toggle false to simulate child view

  const createTrip = (name: string, destination: string, settings: ParentalSettings) => {
    setTrip({
      id: 'parental-001',
      name,
      destination,
      settings,
      children: MOCK_CHILDREN,
    });
  };

  const addStopToChild = (childUid: string, stop: Omit<ParentalStop, 'id' | 'completed'>) => {
    if (!trip) return;
    setTrip({
      ...trip,
      children: trip.children.map(child =>
        child.uid === childUid
          ? {
              ...child,
              stops: [
                ...child.stops,
                { ...stop, id: Date.now().toString(), completed: false },
              ],
            }
          : child
      ),
    });
  };

  const removeStop = (childUid: string, stopId: string) => {
    if (!trip) return;
    setTrip({
      ...trip,
      children: trip.children.map(child =>
        child.uid === childUid
          ? { ...child, stops: child.stops.filter(s => s.id !== stopId) }
          : child
      ),
    });
  };

  const markStopComplete = (childUid: string, stopId: string) => {
    if (!trip) return;
    setTrip({
      ...trip,
      children: trip.children.map(child =>
        child.uid === childUid
          ? {
              ...child,
              stops: child.stops.map(s =>
                s.id === stopId ? { ...s, completed: true } : s
              ),
            }
          : child
      ),
    });
  };

  const updateSettings = (settings: Partial<ParentalSettings>) => {
    if (!trip) return;
    setTrip({ ...trip, settings: { ...trip.settings, ...settings } });
  };

  return (
    <ParentalContext.Provider value={{
      trip, createTrip, addStopToChild, removeStop,
      markStopComplete, updateSettings, isParent,
    }}>
      {children}
    </ParentalContext.Provider>
  );
}

export const useParental = () => {
  const ctx = useContext(ParentalContext);
  if (!ctx) throw new Error('useParental must be used within ParentalProvider');
  return ctx;
};