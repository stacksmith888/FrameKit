import { resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment } from "./math.js";
import { areaPath, linearPath, monotonePath, type Point } from "./path.js";

export type SparklineProps = NumberFormatProps & {
  /** The values, left to right (at least 2). */
  values: number[];
  /** Line color: theme token or CSS color. Default `"primary"`. */
  color?: ColorValue;
  /** Color the line by its trend instead: positive when the last value is above the first, negative when below. Default `false`. */
  trendColor?: boolean;
  /** With `trendColor`, a decrease is good (e.g. latency). Default `false`. */
  invert?: boolean;
  /** Fill a soft gradient under the line. Default `true`. */
  showArea?: boolean;
  /** Mark the last point with a dot. Default `true`. */
  showEndDot?: boolean;
  /** Mark the lowest and highest points with small dots. Default `false`. */
  showMinMax?: boolean;
  /** Include zero in the vertical range. Off: the line uses the full height. Default `false`. */
  includeZero?: boolean;
  /** `"smooth"` or `"linear"`. Default `"smooth"`. */
  curve?: "smooth" | "linear";
  /** Line thickness in pixels. Default `2`. */
  strokeWidth?: number;
  /** Easing of the draw-on. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

/** Plot coordinates are 0..1000 on both axes (y down). */
export const SPARK_SIZE = 1000;

type Mark = { x: number; y: number; opacity: number };

export type SparklineState = {
  color: string;
  line: string;
  area: string;
  /** How far the line is drawn, 0..1 of the width. */
  reveal: number;
  /** Positions as fractions of the box. */
  end: Mark;
  min: Mark;
  max: Mark;
  description: string;
};

/** Pure state of a sparkline that draws on from left to right. */
export function sparklineState(progress: number, p: SparklineProps): SparklineState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const values = p.values.map((v) => (Number.isFinite(v) ? v : 0));
  const n = values.length;
  let lo = Math.min(...values, ...(p.includeZero ? [0] : []));
  let hi = Math.max(...values, ...(p.includeZero ? [0] : []));
  if (!n) lo = hi = 0;
  if (hi === lo) {
    hi += 1;
    lo -= 1;
  }
  // 10% padding top and bottom, so dots and the stroke are not cut off.
  const yAt = (v: number) => (0.9 - (0.8 * (v - lo)) / (hi - lo)) * SPARK_SIZE;
  const xAt = (i: number) => (n <= 1 ? 0.5 : i / (n - 1)) * SPARK_SIZE;
  const pts: Point[] = values.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
  const line = p.curve === "linear" ? linearPath(pts) : monotonePath(pts);
  const reveal = ease(segment(prog, 0, 0.9), p.easing ?? "easeInOutCubic");

  const first = values[0] ?? 0;
  const last = values[n - 1] ?? 0;
  const trend = last > first ? 1 : last < first ? -1 : 0;
  const color = p.trendColor
    ? trend === 0
      ? "var(--fk-muted)"
      : trend > 0 !== !!p.invert
        ? "var(--fk-positive)"
        : "var(--fk-negative)"
    : resolveColor(p.color, "primary");

  const mark = (i: number): Mark => {
    const pt = pts[i] ?? { x: 0, y: SPARK_SIZE / 2 };
    const x = pt.x / SPARK_SIZE;
    return {
      x,
      y: pt.y / SPARK_SIZE,
      opacity: clamp01((reveal - x) * n + 1) * (reveal > 0 ? 1 : 0),
    };
  };
  const minI = values.indexOf(Math.min(...values));
  const maxI = values.indexOf(Math.max(...values));
  const change =
    first !== 0 && n > 1
      ? `, ${trend >= 0 ? "up" : "down"} ${Math.abs(Math.round(((last - first) / Math.abs(first)) * 100))}%`
      : "";
  return {
    color,
    line,
    area: areaPath(line, pts, SPARK_SIZE),
    reveal,
    end: { ...mark(n - 1), opacity: segment(prog, 0.85, 1) },
    min: mark(minI),
    max: mark(maxI),
    description: n
      ? `Trend of ${n} values from ${fmt(Math.min(...values))} to ${fmt(Math.max(...values))}, ending at ${fmt(last)}${change}.`
      : "Trend: no data.",
  };
}
