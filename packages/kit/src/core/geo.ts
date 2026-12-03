// Equirectangular ("plate carrée") projection into FrameKit's 1000×500 map space: longitude
// -180..180 → x 0..1000, latitude 90..-90 → y 0..500. Simple and exact, so a pin is always at
// its coordinates; the world's land outline (worldLand.ts) uses the same space.

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 500;

/** Map-space position of a longitude/latitude in degrees. */
export function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  return { x: ((lon + 180) / 360) * MAP_WIDTH, y: ((90 - lat) / 180) * MAP_HEIGHT };
}

/** A box in degrees: west/east longitudes, north/south latitudes. */
export type GeoBounds = { west: number; east: number; north: number; south: number };

/** The inhabited world: no Antarctica, a little room above Greenland. */
export const WORLD_BOUNDS: GeoBounds = { west: -170, east: 190, north: 84, south: -58 };

/** Named regions, for convenience. */
export const MAP_REGIONS = {
  world: WORLD_BOUNDS,
  europe: { west: -25, east: 45, north: 71, south: 34 },
  "north-america": { west: -170, east: -50, north: 72, south: 7 },
  "south-america": { west: -92, east: -30, north: 14, south: -56 },
  africa: { west: -20, east: 55, north: 38, south: -36 },
  asia: { west: 25, east: 150, north: 70, south: -11 },
  oceania: { west: 105, east: 180, north: 5, south: -50 },
} as const satisfies Record<string, GeoBounds>;

export type MapRegion = keyof typeof MAP_REGIONS;

/**
 * A box of `width` × `height` degrees centred on a place, for MapPins' `region`: zoom in on one
 * city or country. Latitudes are kept within ±85°. The default 24° × 16° shows a country and
 * its neighbours.
 */
export function boundsAround(
  center: { lon: number; lat: number },
  width = 24,
  height = 16,
): GeoBounds {
  return {
    west: center.lon - width / 2,
    east: center.lon + width / 2,
    north: Math.min(85, center.lat + height / 2),
    south: Math.max(-85, center.lat - height / 2),
  };
}

/** The map-space rectangle of a box in degrees. */
export function boundsBox(b: GeoBounds): { x: number; y: number; width: number; height: number } {
  const a = projectLonLat(b.west, b.north);
  const z = projectLonLat(b.east, b.south);
  return { x: a.x, y: a.y, width: Math.max(1, z.x - a.x), height: Math.max(1, z.y - a.y) };
}
