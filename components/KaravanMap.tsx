import { useEffect, useRef } from 'react';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { StyleSheet, View } from 'react-native';

export type MapMember = {
  uid: string;
  name: string;
  color: string;
  lat: number;
  lng: number;
};

export type MapStop = {
  id: string;
  icon: string;
  name: string;
  lat: number;
  lng: number;
  type?: 'required' | 'suggested';
};

type Props = {
  userLat: number;
  userLng: number;
  members?: MapMember[];
  stops?: MapStop[];
  destination?: { lat: number; lng: number; name: string } | null;
  showTrail?: boolean;
  trailCoords?: { latitude: number; longitude: number }[];
};

export default function KaravanMap({
  userLat,
  userLng,
  members = [],
  stops = [],
  destination = null,
  showTrail = false,
  trailCoords = [],
}: Props) {
  const mapRef = useRef<MapView>(null);

  // Re-center map when user location changes
  useEffect(() => {
    mapRef.current?.animateToRegion({
      latitude: userLat,
      longitude: userLng,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    }, 800);
  }, [userLat, userLng]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFillObject}
      provider={PROVIDER_DEFAULT}
      initialRegion={{
        latitude: userLat,
        longitude: userLng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      showsUserLocation={false}
      showsMyLocationButton={false}
      mapType="mutedStandard"
    >
      {/* Your own marker */}
      <Marker
        coordinate={{ latitude: userLat, longitude: userLng }}
        title="You"
        pinColor="#E8803A"
      />

      {/* Other members */}
      {members.map(m => (
        <Marker
          key={m.uid}
          coordinate={{ latitude: m.lat, longitude: m.lng }}
          title={m.name}
          pinColor={m.color}
        />
      ))}

      {/* Stops */}
      {stops.map(stop => (
        <Marker
          key={stop.id}
          coordinate={{ latitude: stop.lat, longitude: stop.lng }}
          title={`${stop.icon} ${stop.name}`}
          pinColor={stop.type === 'required' ? '#5B8DD9' : '#E8803A'}
        />
      ))}

      {/* Destination */}
      {destination && (
        <Marker
          coordinate={{ latitude: destination.lat, longitude: destination.lng }}
          title={destination.name}
          pinColor="#4BC28A"
        />
      )}

      {/* Breadcrumb trail (solo mode) */}
      {showTrail && trailCoords.length > 1 && (
        <Polyline
          coordinates={trailCoords}
          strokeColor="#E8803A"
          strokeWidth={2}
          lineDashPattern={[6, 4]}
        />
      )}
    </MapView>
  );
}