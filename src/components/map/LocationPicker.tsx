import { MapPin } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { PROVIDER_DEFAULT, type Region } from 'react-native-maps';

import type { Coords } from '@/data/types';
import { useTheme } from '@/theme/ThemeProvider';

import { BAKU, sameSpot, type LocationPickerProps } from './locationPicker.shared';

/**
 * The salon's spot on a real map: the pin stays in the middle and the owner moves the map
 * under it. Only the owner's own drags and pinches count, so opening the map never "sets" a
 * location by itself; a GPS fix from outside moves the map to it.
 */
export function LocationPicker({ value, onChange, height = 260 }: LocationPickerProps) {
  const { c, scheme } = useTheme();
  const ref = useRef<MapView>(null);
  const touched = useRef(false);
  const last = useRef<Coords | null>(value);

  useEffect(() => {
    if (!value || sameSpot(value, last.current)) return;
    last.current = value;
    ref.current?.animateCamera({ center: value, zoom: 16 }, { duration: 400 });
  }, [value]);

  const done = (r: Region) => {
    if (!touched.current) return;
    const next = { latitude: r.latitude, longitude: r.longitude };
    if (sameSpot(next, last.current)) return;
    last.current = next;
    onChange(next);
  };

  return (
    <View
      style={[styles.wrap, { height, borderColor: c.line }]}
      onTouchStart={() => {
        touched.current = true;
      }}
    >
      <MapView
        ref={ref}
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          ...(value ?? BAKU),
          latitudeDelta: value ? 0.006 : 0.12,
          longitudeDelta: value ? 0.006 : 0.12,
        }}
        onRegionChangeComplete={done}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        showsPointsOfInterests
        toolbarEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        userInterfaceStyle={scheme}
      />
      {/* The pin's tip marks the centre. */}
      <View pointerEvents="none" style={styles.pin}>
        <MapPin size={38} color="#fff" fill={c.accent} strokeWidth={1.6} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  pin: { position: 'absolute', left: '50%', top: '50%', marginLeft: -19, marginTop: -36 },
});
