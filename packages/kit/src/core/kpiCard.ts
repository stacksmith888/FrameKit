import { type EasingName, ease } from "./easing.js";
import { formatNumber, type NumberFormatProps } from "./format.js";
import { clamp01, segment } from "./math.js";
import { areaPath, monotonePath } from "./path.js";
import { niceScale, scalePosition } from "./scale.js";

export type KpiCardProps = NumberFormatProps & {
  /** Metric name, e.g. `"Active users"`. */
  label: string;
  /** The metric's value; the card counts up to it. */
  value: number;
  /** Value the count starts from. Default `0`. */
  from?: number;
  /** Change versus the previous period, e.g. `12.4` for +12.4%. Omit to hide the delta badge. */
  delta?: number;
  /** Text after the delta number. Default `"%"`. */
  deltaSuffix?: string;
  /** Decimal places of the delta. Default `1`. */
  deltaDecimals?: number;
  /** Treat a decrease as good (e.g. churn, latency): down turns positive-colored. Default `false`. */
  invertDelta?: boolean;
  /** Context after the delta badge, e.g. `"vs last month"`. */
  deltaLabel?: string;
  /** Optional trend values drawn as a small line under the number. */
  sparkline?: number[];
  /** Easing of the count. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type KpiCardState = {
  card: { opacity: number; y: number };
  /** Progress to hand to the counter. */
  valueProgress: number;
  delta: null | {
    text: string;
    direction: "up" | "down" | "flat";
    tone: "positive" | "negative" | "neutral";
    opacity: number;
    x: number;
    description: string;
  };
  sparkline: null | { line: string; area: string; reveal: number };
};

/** Sparkline box: 0..100 wide, 0..32 tall. */
export const SPARK_W = 100;
export const SPARK_H = 32;

/** Pure state of a KPI card. */
export function kpiCardState(progress: number, p: KpiCardProps): KpiCardState {
  const prog = clamp01(progress);
  const cardT = ease(segment(prog, 0, 0.25));
  let delta: KpiCardState["delta"] = null;
  if (p.delta !== undefined) {
    const direction = p.delta > 0 ? "up" : p.delta < 0 ? "down" : "flat";
    const good = direction === "flat" ? null : (direction === "up") !== !!p.invertDelta;
    const t = ease(segment(prog, 0.65, 0.95));
    const text = formatNumber(Math.abs(p.delta), {
      decimals: p.deltaDecimals ?? 1,
      suffix: p.deltaSuffix ?? "%",
      locale: p.locale,
    });
    delta = {
      text,
      direction,
      tone: good === null ? "neutral" : good ? "positive" : "negative",
      opacity: t,
      x: (t - 1) * 0.5,
      description: `${direction === "flat" ? "unchanged" : direction} ${text}${p.deltaLabel ? ` ${p.deltaLabel}` : ""}`,
    };
  }
  let sparkline: KpiCardState["sparkline"] = null;
  if (p.sparkline && p.sparkline.length > 1) {
    const scale = niceScale(p.sparkline, { includeZero: false, maxTicks: 3 });
    const n = p.sparkline.length;
    const pts = p.sparkline.map((v, i) => ({
      x: (i / (n - 1)) * SPARK_W,
      y: 2 + (1 - scalePosition(scale, v)) * (SPARK_H - 4),
    }));
    const line = monotonePath(pts);
    sparkline = {
      line,
      area: areaPath(line, pts, SPARK_H),
      reveal: ease(segment(prog, 0.2, 0.9), "easeInOutCubic"),
    };
  }
  return {
    card: { opacity: cardT, y: (1 - cardT) * 0.75 },
    valueProgress: segment(prog, 0.1, 0.8),
    delta,
    sparkline,
  };
}
