/** Clamps a number to the 0..1 range. NaN becomes 0. */
export function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return n < 0 ? 0 : n > 1 ? 1 : n;
}

/** Clamps `n` to the [min, max] range. */
export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Linear interpolation from `a` to `b` by `t` (not clamped). */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Maps `progress` from the window [start, end] to a local 0..1 progress, clamped.
 * Use it to sequence parts of one animation: `segment(p, 0.2, 0.6)` runs from 20% to 60%.
 */
export function segment(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

/**
 * Local progress of item `index` out of `count` when the items animate one after another
 * with overlap. `overlap` 0 = strictly sequential, 1 = all at once.
 */
export function stagger(progress: number, index: number, count: number, overlap = 0.5): number {
  if (count <= 1) return clamp01(progress);
  const o = clamp01(overlap);
  // Each item lasts `span`; consecutive items start `step` apart, and the last one ends at 1.
  const span = 1 / (count - (count - 1) * o);
  const step = span * (1 - o);
  const start = index * step;
  return segment(progress, start, start + span);
}
