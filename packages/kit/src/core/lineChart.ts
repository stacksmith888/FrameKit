import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";
import { areaPath, linearPath, monotonePath, type Point } from "./path.js";
import { niceScale, scalePosition } from "./scale.js";

/** One line: a name and one value per x label. */
export type LineSeries = {
  /** Series name, shown in the legend and the accessible description. */
  name: string;
  /** One value per point, left to right. */
  values: number[];
  /** Line color: theme token or CSS color. Default: the next theme chart color. */
  color?: ColorValue;
};

export type LineChartProps = NumberFormatProps & {
  /** One or more lines. All series share the same y-axis. */
  series: LineSeries[];
  /** X-axis labels, one per point. */
  labels?: string[];
  /** `"smooth"` draws a curve that never overshoots the data; `"linear"` draws straight segments. Default `"smooth"`. */
  curve?: "smooth" | "linear";
  /** Draw a dot on each data point. Default `true`. */
  showDots?: boolean;
  /** Fill a soft gradient under each line. Default `true` for one series, `false` for several. */
  showArea?: boolean;
  /** Show y-axis gridlines and tick labels. Default `true`. */
  showGrid?: boolean;
  /** Label the last point of each line with its value. Default `true`. */
  showEndValue?: boolean;
  /** Show a legend (only drawn with 2+ series). Default `true`. */
  showLegend?: boolean;
  /** Fixed bottom of the y-axis. Default: auto (includes zero). */
  min?: number;
  /** Fixed top of the y-axis. Default: auto. */
  max?: number;
  /** Line thickness in pixels. Default `3`. */
  strokeWidth?: number;
  /** Easing of the draw-on. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

/** Plot coordinates are 0..1000 on both axes (y down), drawn in a stretched SVG viewBox. */
export const PLOT_SIZE = 1000;

export type LineSeriesState = {
  name: string;
  color: string;
  line: string;
  area: string;
  /** How far the line is drawn, 0..1 of the plot width. */
  reveal: number;
  /** Points as fractions of the plot (x 0..1 left→right, y 0..1 top→bottom). */
  points: Array<{ x: number; y: number; opacity: number }>;
  end: { x: number; y: number; text: string; opacity: number };
};

export type LineChartState = {
  series: LineSeriesState[];
  grid: { opacity: number; lines: Array<{ position: number; label: string }> };
  xLabels: Array<{ text: string; x: number; opacity: number }>;
  legendOpacity: number;
  showArea: boolean;
  description: string;
};

/** Pure state of a draw-on line chart. */
export function lineChartState(progress: number, p: LineChartProps): LineChartState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const all = p.series.flatMap((s) => s.values);
  const scale = niceScale(all, { min: p.min, max: p.max });
  const count = Math.max(1, ...p.series.map((s) => s.values.length));
  const xAt = (i: number) => (count === 1 ? 0.5 : i / (count - 1));
  const draw = segment(prog, 0.12, 1);
  const showArea = p.showArea ?? p.series.length === 1;

  const series = p.series.map((s, si): LineSeriesState => {
    const reveal = ease(stagger(draw, si, p.series.length, 0.6), p.easing ?? "easeInOutCubic");
    const pts: Point[] = s.values.map((v, i) => ({
      x: xAt(i) * PLOT_SIZE,
      y: (1 - scalePosition(scale, v)) * PLOT_SIZE,
    }));
    const line = p.curve === "linear" ? linearPath(pts) : monotonePath(pts);
    const last = s.values.length - 1;
    const lastValue = s.values[last] ?? 0;
    return {
      name: s.name,
      color: s.color ? resolveColor(s.color) : chartColor(si),
      line,
      area: areaPath(line, pts, PLOT_SIZE),
      reveal,
      points: pts.map((pt) => ({
        x: pt.x / PLOT_SIZE,
        y: pt.y / PLOT_SIZE,
        // Pops in as the line reaches it; nothing is visible before the line starts.
        opacity: clamp01((reveal - pt.x / PLOT_SIZE) * count * 2 + 1) * clamp01(reveal * count * 2),
      })),
      end: {
        x: (pts[last]?.x ?? 0) / PLOT_SIZE,
        y: (pts[last]?.y ?? 0) / PLOT_SIZE,
        // Appears as the line arrives at the last point, showing the final value.
        text: fmt(lastValue),
        opacity: segment(reveal, 0.96, 1),
      },
    };
  });

  const gridOpacity = ease(segment(prog, 0, 0.2));
  return {
    series,
    grid: {
      opacity: gridOpacity,
      lines: scale.ticks.map((v) => ({ position: scalePosition(scale, v), label: fmt(v) })),
    },
    xLabels: (p.labels ?? []).map((text, i) => ({ text, x: xAt(i), opacity: gridOpacity })),
    legendOpacity: gridOpacity,
    showArea,
    description: `Line chart. ${p.series
      .map((s) => `${s.name}: ${s.values.map(fmt).join(", ")}`)
      .join("; ")}.`,
  };
}
