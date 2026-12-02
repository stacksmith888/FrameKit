/**
 * Seeded pseudo-random numbers. Views must never call Math.random(): the same seed always
 * yields the same sequence, so a rendered frame is identical on web and in video.
 */

/** Hashes a string seed to a 32-bit unsigned integer (FNV-1a). */
function hashSeed(seed: string | number): number {
  if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
  const s = String(seed);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 step: returns a float in [0, 1) for a 32-bit state. */
function mulberry32(a: number): number {
  let t = (a + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** A deterministic random float in [0, 1) for the given seed. */
export function random(seed: string | number): number {
  return mulberry32(hashSeed(seed));
}

/** A deterministic generator: each call returns the next float in [0, 1). */
export function createRandom(seed: string | number): () => number {
  let state = hashSeed(seed);
  return () => {
    const value = mulberry32(state);
    state = (state + 0x6d2b79f5) | 0;
    return value;
  };
}

/** A deterministic float in [min, max) for the given seed. */
export function randomBetween(seed: string | number, min: number, max: number): number {
  return min + (max - min) * random(seed);
}
