import { resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { formatNumber, numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";
import { niceScale } from "./scale.js";

/** One metric compared before and after. */
export type ComparisonItem = { label: string; before: number; after: number };

export type ComparisonBarsProps = NumberFormatProps & {
  /** Rows to compare. All rows share one scale. */
  items: ComparisonItem[];
  /** Legend text for the first bar. Default `"Before"`. */
  beforeLabel?: string;
  /** Legend text for the second bar. Default `"After"`. */
  afterLabel?: string;
  /** Color of the "before" bars. Default `"muted"`. */
  beforeColor?: ColorValue;
  /** Color of the "after" bars. Default `"primary"`. */
  afterColor?: ColorValue;
  /** Fixed scale maximum. Default: auto. */
  max?: number;
  /** Show values at the end of the bars. Default `true`. */
  showValues?: boolean;
  /** Show the percent change badge per row. Default `true`. */
  showChange?: boolean;
  /** A decrease is an improvement (e.g. load time). Default `false`. */
  lowerIsBetter?: boolean;
  /** Easing of each bar. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type ComparisonBar = {
  size: number;
  text: string;
  finalText: string;
  opacity: number;
  color: string;
};

export type ComparisonRow = {
  label: string;
  labelOpacity: number;
  before: ComparisonBar;
  after: ComparisonBar;
  change: null | { text: string; tone: "positive" | "negative" | "neutral"; opacity: number };
};

export type ComparisonBarsState = {
  legend: {
    before: string;
    after: string;
    beforeColor: string;
    afterColor: string;
    opacity: number;
  };
  rows: ComparisonRow[];
  description: string;
};

/** Pure state of before/after comparison bars. */
export function comparisonBarsState(progress: number, p: ComparisonBarsProps): ComparisonBarsState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const easing = p.easing ?? "easeOutCubic";
  const scale = niceScale(
    p.items.flatMap((i) => [i.before, i.after]),
    { max: p.max, maxTicks: 4 },
  );
  const beforeColor = resolveColor(p.beforeColor, "muted");
  const afterColor = resolveColor(p.afterColor, "primary");
  const sizeOf = (v: number) => clamp01(Math.max(0, v) / scale.max);
  const n = p.items.length;

  const rows = p.items.map((item, i): ComparisonRow => {
    const local = stagger(segment(prog, 0.1, 1), i, n, 0.6);
    const tb = ease(segment(local, 0, 0.5), easing);
    const ta = ease(segment(local, 0.35, 0.9), easing);
    let change: ComparisonRow["change"] = null;
    if (p.showChange !== false && item.before !== 0) {
      const pct = ((item.after - item.before) / Math.abs(item.before)) * 100;
      const better = pct === 0 ? null : pct > 0 !== !!p.lowerIsBetter;
      change = {
        text: `${pct > 0 ? "+" : pct < 0 ? "−" : ""}${formatNumber(Math.abs(pct), { suffix: "%", locale: p.locale })}`,
        tone: better === null ? "neutral" : better ? "positive" : "negative",
        opacity: ease(segment(local, 0.8, 1)),
      };
    }
    return {
      label: item.label,
      labelOpacity: segment(local, 0, 0.12),
      before: {
        size: sizeOf(item.before) * tb,
        text: fmt(item.before * tb),
        finalText: fmt(item.before),
        opacity: segment(local, 0.1, 0.4),
        color: beforeColor,
      },
      after: {
        size: sizeOf(item.after) * ta,
        text: fmt(item.after * ta),
        finalText: fmt(item.after),
        opacity: segment(local, 0.45, 0.75),
        color: afterColor,
      },
      change,
    };
  });

  const before = p.beforeLabel ?? "Before";
  const after = p.afterLabel ?? "After";
  return {
    legend: { before, after, beforeColor, afterColor, opacity: ease(segment(prog, 0, 0.15)) },
    rows,
    description: `Comparison chart, ${before} versus ${after}. ${rows
      .map((r) => `${r.label}: ${r.before.finalText} to ${r.after.finalText}`)
      .join(", ")}.`,
  };
}
