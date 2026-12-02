/** Rounds away floating-point noise (0.1 + 0.2 -> 0.3) so tick labels stay clean. */
function tidy(n: number): number {
  return Number(n.toPrecision(12));
}

/** Heckbert's "nice number": the 1, 2, 5 or 10 multiple of a power of ten nearest `x`. */
function nice(x: number): number {
  const exp = Math.floor(Math.log10(x));
  const f = x / 10 ** exp;
  const nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10;
  return nf * 10 ** exp;
}

export type NiceScale = {
  /** Bottom of the axis (≤ data minimum). */
  min: number;
  /** Top of the axis (≥ data maximum). */
  max: number;
  /** Distance between ticks. */
  step: number;
  /** Tick values from min to max. */
  ticks: number[];
};

/**
 * Auto-scales an axis to round numbers. Includes zero unless `includeZero` is false.
 * Explicit `min` / `max` overrides are honored exactly.
 */
export function niceScale(
  values: number[],
  {
    min,
    max,
    maxTicks = 5,
    includeZero = true,
  }: { min?: number; max?: number; maxTicks?: number; includeZero?: boolean } = {},
): NiceScale {
  const finite = values.filter(Number.isFinite);
  let lo = finite.length ? Math.min(...finite) : 0;
  let hi = finite.length ? Math.max(...finite) : 1;
  if (includeZero) {
    lo = Math.min(0, lo);
    hi = Math.max(0, hi);
  }
  if (min !== undefined) lo = min;
  if (max !== undefined) hi = max;
  if (hi <= lo) hi = lo + 1;

  const step = nice((hi - lo) / Math.max(1, maxTicks - 1));
  const sMin = min ?? tidy(Math.floor(lo / step) * step);
  const sMax = max ?? tidy(Math.ceil(hi / step) * step);
  const ticks: number[] = [];
  for (let v = Math.ceil(sMin / step) * step; v <= sMax + step / 1e6; v += step)
    ticks.push(tidy(v));
  return { min: sMin, max: sMax, step, ticks };
}

/** Position of `value` on a scale, 0 (min) to 1 (max). */
export function scalePosition(scale: Pick<NiceScale, "min" | "max">, value: number): number {
  return (value - scale.min) / (scale.max - scale.min);
}
