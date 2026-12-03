import { resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { clamp01 } from "./math.js";

export type SegmentedProgressProps = {
  /** Number of segments, e.g. one per tip, step or story. Default `4`. */
  segments?: number;
  /** Relative length of each segment, e.g. `[2, 1, 1]`. Default: all the same. */
  weights?: number[];
  /** Bar height in pixels. Default `8`. */
  thickness?: number;
  /** Space between segments in pixels. Default `10`. */
  gap?: number;
  /** Fill color. Default `"primary"`. */
  color?: ColorValue;
  /** Color of the unfilled track. Default: a faint tint of the foreground. */
  trackColor?: ColorValue;
  /** Round the segment ends. Default `true`. */
  rounded?: boolean;
  /** Easing of each segment's fill. Default `"linear"`. */
  easing?: EasingName;
};

export type SegmentedProgressState = {
  /** Each segment: its share of the width (0..1) and how full it is (0..1). */
  segments: Array<{ width: number; fill: number }>;
  /** The segment filling now, from 0 (the last one once all are full). */
  current: number;
  color: string;
  trackColor: string;
  description: string;
};

/** Pure state of a story-style progress bar: segments that fill one after another. */
export function segmentedProgressState(
  progress: number,
  p: SegmentedProgressProps,
): SegmentedProgressState {
  const prog = clamp01(progress);
  const n = Math.max(1, Math.round(p.segments ?? p.weights?.length ?? 4));
  const raw = Array.from({ length: n }, (_, i) => Math.max(0, p.weights?.[i] ?? 1));
  const sum = raw.reduce((s, w) => s + w, 0);
  const shares = raw.map((w) => (sum > 0 ? w / sum : 1 / n));
  let start = 0;
  const fills = shares.map((share) => {
    const fill =
      prog >= 1 ? 1 : share > 0 ? clamp01((prog - start) / share) : prog >= start ? 1 : 0;
    start += share;
    return fill;
  });
  const filling = fills.findIndex((f) => f < 1);
  const current = filling < 0 ? n - 1 : filling;
  const segments = shares.map((share, i) => ({
    width: share,
    fill: ease(fills[i]!, p.easing ?? "linear"),
  }));
  return {
    segments,
    current,
    color: resolveColor(p.color, "primary"),
    trackColor: p.trackColor
      ? resolveColor(p.trackColor)
      : "color-mix(in srgb, var(--fk-foreground) 20%, transparent)",
    description: `Progress: part ${current + 1} of ${n}.`,
  };
}
