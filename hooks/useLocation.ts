import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';

export type Coords = {
  lat: number;
  lng: number;
};

type Options = {
  trackTrail?: boolean;   // record breadcrumb history (solo mode)
  updateInterval?: number; // ms between GPS updates (default 4000)
};

export function useLocation({ trackTrail = false, updateInterval = 4000 }: Options = {}) {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [trail, setTrail] = useState<{ latitude: number; longitude: number }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'pending'>('pending');
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  useEffect(() => {
    let active = true;

    const start = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (!active) return;

      if (status !== 'granted') {
        setPermission('denied');
        setError('Location permission denied. Please enable it in Settings.');
        return;
      }

      setPermission('granted');

      // Get an immediate fix
      const initial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      if (!active) return;

      const c = { lat: initial.coords.latitude, lng: initial.coords.longitude };
      setCoords(c);
      if (trackTrail) {
        setTrail([{ latitude: c.lat, longitude: c.lng }]);
      }

      // Then subscribe to updates
      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: updateInterval,
          distanceInterval: 10, // only update if moved 10m
        },
        (loc) => {
          if (!active) return;
          const next = { lat: loc.coords.latitude, lng: loc.coords.longitude };
          setCoords(next);
          if (trackTrail) {
            setTrail(prev => [...prev, { latitude: next.lat, longitude: next.lng }]);
          }
        }
      );
    };

    start().catch(err => {
      if (active) setError(err.message);
    });

    return () => {
      active = false;
      watchRef.current?.remove();
    };
  }, []);

  return { coords, trail, error, permission };
}