import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01 } from "./math.js";

/** One slice of a donut. */
export type RingSegment = {
  label: string;
  value: number;
  /** Slice color: theme token or CSS color. Default: the next theme chart color. */
  color?: ColorValue;
};

export type ProgressRingProps = NumberFormatProps & {
  /** Ring mode: the value to fill to (out of `max`). Ignored when `segments` is set. */
  value?: number;
  /** Ring mode: the value of a full circle. Default `100`. */
  max?: number;
  /** Donut mode: slices that sweep in one after another, sized by value. */
  segments?: RingSegment[];
  /** Diameter in pixels. Default `160`. */
  size?: number;
  /** Ring thickness in pixels. Default `size / 10`. */
  thickness?: number;
  /** Ring mode fill color. Default `"primary"`. */
  color?: ColorValue;
  /** Color of the unfilled track. Default `"border"`. */
  trackColor?: ColorValue;
  /** Round the ends of the ring-mode arc. Default `true`. */
  rounded?: boolean;
  /** Gap between donut slices, in degrees. Default `2`. */
  gap?: number;
  /** Show the counting value in the center. Default `true`. */
  showValue?: boolean;
  /** Caption under the center value. */
  label?: string;
  /** Donut mode: text in the center instead of the counting total. */
  centerText?: string;
  /** Donut mode: list the slices beside the ring. Default `true`. */
  showLegend?: boolean;
  /** Easing of the sweep. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type RingArc = {
  label: string;
  color: string;
  /** Start angle as a fraction of the circle (0 = 12 o'clock, clockwise). */
  start: number;
  /** Drawn length as a fraction of the circle. */
  length: number;
  /** Final value, formatted (legend). */
  valueText: string;
  /** Legend row opacity. */
  opacity: number;
};

export type ProgressRingState = {
  mode: "ring" | "donut";
  arcs: RingArc[];
  centerText: string;
  finalCenterText: string;
  description: string;
};

/** Pure state of a progress ring (single value) or donut (segments). */
export function progressRingState(progress: number, p: ProgressRingProps): ProgressRingState {
  const sweep = ease(progress, p.easing ?? "easeOutCubic");

  if (p.segments?.length) {
    const fmt = numberFormatter(p);
    const total = p.segments.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    const gap = p.segments.length > 1 ? (p.gap ?? 2) / 360 : 0;
    let cursor = 0;
    const arcs = p.segments.map((seg, i): RingArc => {
      const full = Math.max(0, seg.value) / total;
      const start = cursor;
      cursor += full;
      const visible = Math.max(0, full - gap);
      return {
        label: seg.label,
        color: seg.color ? resolveColor(seg.color) : chartColor(i),
        start: start + gap / 2,
        length: Math.min(visible, Math.max(0, sweep - start)),
        valueText: fmt(seg.value),
        // Each legend row fades in as the sweep reaches its slice.
        opacity: clamp01((sweep - start) / Math.max(1e-6, Math.min(0.08, 1 - start))),
      };
    });
    const totalValue = p.segments.reduce((s, x) => s + x.value, 0);
    return {
      mode: "donut",
      arcs,
      centerText: p.centerText ?? fmt(totalValue * sweep),
      finalCenterText: p.centerText ?? fmt(totalValue),
      description: `Donut chart. ${arcs.map((a) => `${a.label}: ${a.valueText}`).join(", ")}.`,
    };
  }

  const max = p.max ?? 100;
  const value = p.value ?? 0;
  const fmt = numberFormatter({ suffix: max === 100 ? "%" : "", ...p });
  const fraction = clamp01(value / max);
  return {
    mode: "ring",
    arcs: [
      {
        label: p.label ?? "Progress",
        color: resolveColor(p.color),
        start: 0,
        length: fraction * sweep,
        valueText: fmt(value),
        opacity: 1,
      },
    ],
    centerText: fmt(value * sweep),
    finalCenterText: fmt(value),
    description: `${p.label ?? "Progress"}: ${fmt(value)}${max === 100 ? "" : ` of ${fmt(max)}`}.`,
  };
}
