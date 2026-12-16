import type { Coords } from '@/data/types';

export type LocationPickerProps = {
  /** The chosen spot, or null when the salon has none yet (the map opens on Baku). */
  value: Coords | null;
  /** Called when the owner moves the map: the spot under the centre pin. */
  onChange: (coords: Coords) => void;
  height?: number;
};

/** Baku's centre, where the map opens before a spot is chosen. */
export const BAKU: Coords = { latitude: 40.4093, longitude: 49.8671 };

/** Within about 10 cm: the same spot. */
export const sameSpot = (a: Coords | null, b: Coords | null) =>
  !!a && !!b && Math.abs(a.latitude - b.latitude) < 1e-6 && Math.abs(a.longitude - b.longitude) < 1e-6;
