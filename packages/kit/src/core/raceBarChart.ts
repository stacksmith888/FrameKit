import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, lerp, segment } from "./math.js";

/** One competitor: a name and one value per period. */
export type RaceSeries = {
  name: string;
  /** One value per period, in the order of `periods`. */
  values: number[];
  /** Bar color: theme token or CSS color. Default: a chart color by position in `series`. */
  color?: ColorValue;
};

export type RaceBarChartProps = NumberFormatProps & {
  /** Period names, e.g. years. Shown large while the race runs. */
  periods: string[];
  /** The competitors. */
  series: RaceSeries[];
  /** Bars shown at once (the top N). Default `8`. */
  top?: number;
  /** Show the current period in the corner. Default `true`. */
  showPeriod?: boolean;
  /** Easing of rank swaps within each period. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

export type RaceBar = {
  name: string;
  color: string;
  value: number;
  text: string;
  /** Position from the top in rows (0 = first); fractional while overtaking. */
  position: number;
  /** Bar length as a fraction of the current maximum. */
  width: number;
  opacity: number;
};

export type RaceBarChartState = {
  /** Fractional period index (0..periods-1). */
  time: number;
  period: string;
  bars: RaceBar[];
  /** Number of row slots (top). */
  rows: number;
  frameOpacity: number;
  description: string;
};

/** Ranks (0 = largest) of every series at period `k`; ties keep the series order. */
export function ranksAt(series: RaceSeries[], k: number): number[] {
  const order = series
    .map((s, i) => ({ i, v: s.values[k] ?? 0 }))
    .sort((a, b) => b.v - a.v || a.i - b.i)
    .map((x) => x.i);
  const ranks: number[] = [];
  order.forEach((seriesIndex, rank) => (ranks[seriesIndex] = rank));
  return ranks;
}

/**
 * Pure state of a bar chart race. Progress runs through the periods (with a short hold at both
 * ends); values interpolate linearly and ranks glide between periods, so at a period boundary
 * every bar sits exactly on its rank with that period's value.
 */
export function raceBarChartState(progress: number, p: RaceBarChartProps): RaceBarChartState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const periods = Math.max(1, p.periods.length);
  const top = Math.max(1, Math.round(p.top ?? 8));
  const time = segment(prog, 0.06, 0.94) * (periods - 1);
  const k = Math.min(periods - 2, Math.floor(time));
  const local = periods === 1 ? 0 : time - Math.max(0, k);
  const k0 = Math.max(0, k);
  const k1 = Math.min(periods - 1, k0 + 1);
  const r0 = ranksAt(p.series, k0);
  const r1 = ranksAt(p.series, k1);
  const swap = ease(local, p.easing ?? "easeInOutCubic");
  const val = (s: RaceSeries, i: number) => {
    const v = s.values[i] ?? 0;
    return Number.isFinite(v) ? v : 0;
  };
  const values = p.series.map((s) => lerp(val(s, k0), val(s, k1), local));
  const max = Math.max(1e-9, ...values);
  const frameOpacity = ease(segment(prog, 0, 0.06));

  const bars = p.series.map((s, i): RaceBar => {
    const position = lerp(r0[i]!, r1[i]!, swap);
    return {
      name: s.name,
      color: s.color ? resolveColor(s.color) : chartColor(i),
      value: values[i]!,
      text: fmt(values[i]!),
      position,
      width: Math.max(0, values[i]!) / max,
      // Bars below the top N slide out of the bottom row and fade.
      opacity: clamp01(top - position) * frameOpacity,
    };
  });

  const last = periods - 1;
  const final = ranksAt(p.series, last);
  const leaders = p.series
    .map((s, i) => ({ s, r: final[i]! }))
    .sort((a, b) => a.r - b.r)
    .slice(0, top)
    .map(({ s }) => `${s.name} ${fmt(val(s, last))}`);
  return {
    time,
    period: p.periods[Math.round(time)] ?? "",
    bars,
    rows: Math.min(top, p.series.length),
    frameOpacity,
    description: `Bar chart race from ${p.periods[0] ?? ""} to ${p.periods[last] ?? ""}. In ${
      p.periods[last] ?? ""
    }: ${leaders.join(", ")}.`,
  };
}
