import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";
import { niceScale, scalePosition } from "./scale.js";

/** One labeled value. */
export type Datum = { label: string; value: number };

export type BarChartProps = NumberFormatProps & {
  /** The bars, in order. Values are auto-scaled to round axis numbers. */
  data: Datum[];
  /** Bars grow up (`"vertical"`) or to the right (`"horizontal"`). Default `"vertical"`. */
  orientation?: "vertical" | "horizontal";
  /** Bar color: a theme token like `"primary"` / `"chart-2"`, or any CSS color. Default `"primary"`. */
  color?: ColorValue;
  /** Color each bar with the next theme chart color instead of `color`. Default `false`. */
  multicolor?: boolean;
  /** Fixed top of the value axis. Default: auto-scaled from the data. */
  max?: number;
  /** Show each bar's value, counting up as it grows. Default `true`. */
  showValues?: boolean;
  /** Show the category labels. Default `true`. */
  showLabels?: boolean;
  /** Show horizontal gridlines at round values. Default `true`. */
  showGrid?: boolean;
  /** How much consecutive bars overlap in time, 0 (one by one) to 1 (all together). Default `0.7`. */
  overlap?: number;
  /** Easing of each bar. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type BarState = {
  label: string;
  color: string;
  /** Start of the bar along the value axis, 0..1. */
  start: number;
  /** Current length of the bar along the value axis, 0..1. */
  size: number;
  /** Current value label, formatted. */
  text: string;
  /** Final value, formatted. */
  finalText: string;
  /** Opacity of the value label. */
  labelOpacity: number;
};

export type BarChartState = {
  bars: BarState[];
  grid: { opacity: number; lines: Array<{ position: number; label: string }> };
  /** Accessible description of the final chart. */
  description: string;
};

/** Pure state of an animated bar chart. */
export function barChartState(progress: number, p: BarChartProps): BarChartState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const scale = niceScale(
    p.data.map((d) => d.value),
    { max: p.max },
  );
  const zero = clamp01(scalePosition(scale, 0));
  const n = p.data.length;
  const bars = p.data.map((d, i): BarState => {
    const local = stagger(prog, i, n, p.overlap ?? 0.7);
    const t = ease(local, p.easing ?? "easeOutCubic");
    const end = clamp01(scalePosition(scale, d.value));
    const size = Math.abs(end - zero) * t;
    return {
      label: d.label,
      color: p.multicolor ? chartColor(i) : resolveColor(p.color),
      start: d.value >= 0 ? zero : zero - size,
      size,
      text: fmt(d.value * t),
      finalText: fmt(d.value),
      labelOpacity: segment(local, 0.15, 0.5),
    };
  });
  return {
    bars,
    grid: {
      opacity: ease(segment(prog, 0, 0.25)),
      lines: scale.ticks.map((v) => ({ position: scalePosition(scale, v), label: fmt(v) })),
    },
    description: `Bar chart. ${bars.map((b) => `${b.label}: ${b.finalText}`).join(", ")}.`,
  };
}
