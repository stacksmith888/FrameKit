import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";
import { linearPath, monotonePath, type Point } from "./path.js";
import { niceScale, scalePosition } from "./scale.js";

/** One filled area: a name and one value per x label. */
export type AreaSeries = {
  /** Series name, shown in the legend and the accessible description. */
  name: string;
  /** One value per point, left to right. */
  values: number[];
  /** Fill and line color: theme token or CSS color. Default: the next theme chart color. */
  color?: ColorValue;
};

export type AreaChartProps = NumberFormatProps & {
  /** One or more areas, bottom first when stacked. */
  series: AreaSeries[];
  /** X-axis labels, one per point. */
  labels?: string[];
  /** Stack the series on top of each other (the top edge is the total). Off: areas overlap. Default `true`. */
  stacked?: boolean;
  /** `"rise"` grows the areas up from the baseline; `"draw"` reveals them left to right. Default `"rise"`. */
  reveal?: "rise" | "draw";
  /** `"smooth"` never overshoots the data; `"linear"` draws straight segments. Default `"smooth"`. */
  curve?: "smooth" | "linear";
  /** Draw a line along the top edge of each area. Default `true`. */
  showLine?: boolean;
  /** Show y-axis gridlines and tick labels. Default `true`. */
  showGrid?: boolean;
  /** Label the last point: the total when stacked, each series otherwise. Default `true`. */
  showEndValue?: boolean;
  /** Show a legend (only drawn with 2+ series). Default `true`. */
  showLegend?: boolean;
  /** Fixed bottom of the y-axis. Default: auto (includes zero). */
  min?: number;
  /** Fixed top of the y-axis. Default: auto. */
  max?: number;
  /** Edge line thickness in pixels. Default `2.5`. */
  strokeWidth?: number;
  /** Easing of the reveal. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

/** Plot coordinates are 0..1000 on both axes (y down). */
export const AREA_PLOT_SIZE = 1000;

export type AreaSeriesState = {
  name: string;
  color: string;
  /** The top edge. */
  line: string;
  /** The filled band (down to the series below, or the baseline). */
  area: string;
  /** Clip reveal, 0..1 of the plot width (always 1 with `reveal: "rise"`). */
  clip: number;
};

export type AreaChartState = {
  series: AreaSeriesState[];
  /** Fill gradient opacity at the top and the bottom of the plot. */
  fill: { top: number; bottom: number };
  grid: { opacity: number; lines: Array<{ position: number; label: string }> };
  xLabels: Array<{ text: string; x: number; opacity: number }>;
  ends: Array<{ x: number; y: number; text: string; color: string; opacity: number }>;
  legendOpacity: number;
  description: string;
};

const P = AREA_PLOT_SIZE;

/** Pure state of an (optionally stacked) area chart. */
export function areaChartState(progress: number, p: AreaChartProps): AreaChartState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const stacked = p.stacked ?? true;
  const count = Math.max(1, ...p.series.map((s) => s.values.length));
  const val = (s: AreaSeries, i: number) => {
    const v = s.values[i] ?? 0;
    return Number.isFinite(v) ? v : 0;
  };
  // Final cumulative tops, for the axis (which never moves).
  const tops: number[][] = [];
  p.series.forEach((s, si) => {
    tops.push(
      Array.from({ length: count }, (_, i) => (stacked && si ? tops[si - 1]![i]! : 0) + val(s, i)),
    );
  });
  const scale = niceScale(stacked ? tops.flat() : p.series.flatMap((s) => s.values), {
    min: p.min,
    max: p.max,
  });
  const xAt = (i: number) => (count === 1 ? 0.5 : i / (count - 1));
  const yAt = (v: number) => (1 - scalePosition(scale, v)) * P;
  const draw = segment(prog, 0.12, 1);
  const rise = p.reveal !== "draw";
  const curve = p.curve === "linear" ? linearPath : monotonePath;
  const baseline = clamp01(scalePosition(scale, Math.max(scale.min, Math.min(0, scale.max))));

  const reveals = p.series.map((_, si) =>
    ease(stagger(draw, si, p.series.length, stacked ? 0.75 : 0.6), p.easing ?? "easeInOutCubic"),
  );
  // Current (animated) cumulative values.
  const current: number[][] = [];
  p.series.forEach((s, si) => {
    const k = rise ? reveals[si]! : 1;
    current.push(
      Array.from(
        { length: count },
        (_, i) => (stacked && si ? current[si - 1]![i]! : 0) + val(s, i) * k,
      ),
    );
  });

  const series = p.series.map((s, si): AreaSeriesState => {
    const top: Point[] = current[si]!.map((v, i) => ({ x: xAt(i) * P, y: yAt(v) }));
    const line = curve(top);
    let area: string;
    if (stacked && si) {
      const below: Point[] = current[si - 1]!.map((v, i) => ({ x: xAt(i) * P, y: yAt(v) }));
      area = `${line} ${curve(below.reverse()).replace(/^M/, "L")} Z`;
    } else {
      const by = (1 - baseline) * P;
      area = `${line} L${top[top.length - 1]!.x} ${by} L${top[0]!.x} ${by} Z`;
    }
    return {
      name: s.name,
      color: s.color ? resolveColor(s.color) : chartColor(si),
      line,
      area,
      clip: rise ? 1 : reveals[si]!,
    };
  });

  const last = count - 1;
  const endOpacity = segment(draw, 0.92, 1);
  const ends = stacked
    ? p.series.length
      ? [
          {
            x: xAt(last),
            y: yAt(tops[tops.length - 1]![last]!) / P,
            text: fmt(tops[tops.length - 1]![last]!),
            color: series[series.length - 1]!.color,
            opacity: endOpacity,
          },
        ]
      : []
    : p.series.map((s, si) => ({
        x: xAt(last),
        y: yAt(val(s, last)) / P,
        text: fmt(val(s, last)),
        color: series[si]!.color,
        opacity: segment(reveals[si]!, 0.96, 1),
      }));

  const gridOpacity = ease(segment(prog, 0, 0.2));
  const totals = tops.length ? tops[tops.length - 1]! : [];
  return {
    series,
    fill: stacked ? { top: 0.5, bottom: 0.3 } : { top: 0.28, bottom: 0 },
    grid: {
      opacity: gridOpacity,
      lines: scale.ticks.map((v) => ({ position: scalePosition(scale, v), label: fmt(v) })),
    },
    xLabels: (p.labels ?? []).map((text, i) => ({ text, x: xAt(i), opacity: gridOpacity })),
    ends,
    legendOpacity: gridOpacity,
    description:
      `${stacked && p.series.length > 1 ? "Stacked area" : "Area"} chart. ` +
      p.series.map((s) => `${s.name}: ${s.values.map(fmt).join(", ")}`).join("; ") +
      (stacked && p.series.length > 1 ? `. Total: ${totals.map(fmt).join(", ")}.` : "."),
  };
}
