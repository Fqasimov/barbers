import { MapPin, Minus, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View, type PointerEvent } from 'react-native';

import { Text } from '@/components/ui/Text';
import type { Coords } from '@/data/types';
import { useTheme } from '@/theme/ThemeProvider';

import { BAKU, sameSpot, type LocationPickerProps } from './locationPicker.shared';

/**
 * The salon's spot on a real street map in a browser (the app's map on the web is an
 * illustration, too rough to place a door on). Web Mercator tiles from OpenStreetMap; the pin stays
 * in the middle and the owner drags the map under it, with + / − to zoom.
 */
const TILE = 256;
const MIN_Z = 10;
const MAX_Z = 19;

// OpenStreetMap's own tiles, as on the website; fine for a few owners placing a pin.
const tileUrl = (z: number, x: number, y: number) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;

/** Coords → world pixels at zoom z. */
function toPx({ latitude, longitude }: Coords, z: number) {
  const n = TILE * 2 ** z;
  const s = Math.sin((latitude * Math.PI) / 180);
  return { x: ((longitude + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}

/** World pixels at zoom z → coords. */
function toCoords(x: number, y: number, z: number): Coords {
  const n = TILE * 2 ** z;
  const lon = (x / n) * 360 - 180;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  return { latitude: lat, longitude: lon };
}

export function LocationPicker({ value, onChange, height = 260 }: LocationPickerProps) {
  const { c } = useTheme();
  const [width, setWidth] = useState(0);
  const [z, setZ] = useState(value ? 16 : 12);
  const [center, setCenter] = useState<Coords>(value ?? BAKU);
  const [drag, setDrag] = useState({ x: 0, y: 0 });

  // A GPS fix (or any value from outside) moves the map there; our own drags already did.
  const [seen, setSeen] = useState(value);
  if (value && !sameSpot(value, seen)) {
    setSeen(value);
    if (!sameSpot(value, center)) {
      setCenter(value);
      setZ((cur) => Math.max(cur, 16));
    }
  }

  // Dragging: plain pointer events (mouse, touch, pen), captured so the drag survives leaving the map.
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const handlers = {
    onPointerDown: (e: PointerEvent) => {
      const ev = e.nativeEvent;
      (e.currentTarget as unknown as Element).setPointerCapture?.(ev.pointerId);
      setStart({ x: ev.clientX, y: ev.clientY });
    },
    onPointerMove: (e: PointerEvent) => {
      if (!start) return;
      setDrag({ x: e.nativeEvent.clientX - start.x, y: e.nativeEvent.clientY - start.y });
    },
    onPointerUp: (e: PointerEvent) => {
      if (!start) return;
      const dx = e.nativeEvent.clientX - start.x;
      const dy = e.nativeEvent.clientY - start.y;
      setStart(null);
      setDrag({ x: 0, y: 0 });
      if (Math.abs(dx) + Math.abs(dy) < 3) return;
      const p = toPx(center, z);
      const next = toCoords(p.x - dx, p.y - dy, z);
      setCenter(next);
      onChange(next);
    },
    onPointerCancel: () => {
      setStart(null);
      setDrag({ x: 0, y: 0 });
    },
  };

  const tiles = useMemo(() => {
    if (!width) return [];
    const p = toPx(center, z);
    const left = p.x - drag.x - width / 2;
    const top = p.y - drag.y - height / 2;
    const max = 2 ** z;
    const out: { key: string; uri: string; x: number; y: number }[] = [];
    for (let tx = Math.floor(left / TILE); tx <= Math.floor((left + width) / TILE); tx++) {
      for (let ty = Math.floor(top / TILE); ty <= Math.floor((top + height) / TILE); ty++) {
        if (ty < 0 || ty >= max) continue;
        const wx = ((tx % max) + max) % max;
        out.push({
          key: `${z}/${tx}/${ty}`,
          uri: tileUrl(z, wx, ty),
          x: tx * TILE - left,
          y: ty * TILE - top,
        });
      }
    }
    return out;
  }, [center, z, drag, width, height]);

  const zoom = (d: number) => {
    const next = Math.min(MAX_Z, Math.max(MIN_Z, z + d));
    if (next === z) return;
    setZ(next);
  };

  return (
    <View
      style={[styles.wrap, { height, borderColor: c.line, backgroundColor: c.sunken }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <View style={[StyleSheet.absoluteFill, styles.grab, start && styles.grabbing]} {...handlers}>
        {tiles.map((t) => (
          <Image
            key={t.key}
            source={{ uri: t.uri }}
            style={{ position: 'absolute', left: t.x, top: t.y, width: TILE, height: TILE, pointerEvents: 'none' }}
          />
        ))}
      </View>
      <View pointerEvents="none" style={styles.pin}>
        <MapPin size={38} color="#fff" fill={c.accent} strokeWidth={1.6} />
      </View>
      <View style={styles.zoom}>
        {[
          { d: 1, Icon: Plus, label: 'Zoom in' },
          { d: -1, Icon: Minus, label: 'Zoom out' },
        ].map(({ d, Icon, label }) => (
          <Pressable
            key={d}
            onPress={() => zoom(d)}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={[styles.zoomBtn, { backgroundColor: c.surface, borderColor: c.line }]}
          >
            <Icon size={18} color={c.ink} strokeWidth={2} />
          </Pressable>
        ))}
      </View>
      <View pointerEvents="none" style={[styles.credit, { backgroundColor: c.surface }]}>
        <Text variant="micro" tone="muted">
          © OpenStreetMap
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16, overflow: 'hidden', borderWidth: 1 },
  grab: { cursor: 'grab', touchAction: 'none', userSelect: 'none' } as object,
  grabbing: { cursor: 'grabbing' } as object,
  pin: { position: 'absolute', left: '50%', top: '50%', marginLeft: -19, marginTop: -36 },
  zoom: { position: 'absolute', right: 10, top: 10, gap: 6 },
  zoomBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  credit: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderTopLeftRadius: 6,
  },
});
