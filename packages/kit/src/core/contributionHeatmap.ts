import {
  civilFromDays,
  daysFromCivil,
  formatIsoDate,
  MONTH_NAMES,
  parseIsoDate,
  weekday,
  WEEKDAY_NAMES,
} from "./calendar.js";
import { resolveColor, tint, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment } from "./math.js";

export type ContributionHeatmapProps = NumberFormatProps & {
  /** One count per day, starting at `startDate`. A year is 365 or 366 values. */
  values: number[];
  /** Date of the first value, `"YYYY-MM-DD"`. */
  startDate: string;
  /** First row of each week column. Default `"monday"`. */
  weekStart?: "sunday" | "monday";
  /** Color steps above zero; a day's step is its count relative to the busiest day. Default `4`. */
  levels?: number;
  /** The count that gets the darkest color. Default: the busiest day's. Set it to share one scale between several heatmaps. */
  max?: number;
  /** Color of the busiest days: theme token or CSS color. Default `"primary"`. */
  color?: ColorValue;
  /** What is counted, after the total: `"1,204 commits"`. Default `"contributions"`. */
  unit?: string;
  /** Text after the total, e.g. `"in 2026"`. Default: none. */
  period?: string;
  /** Show the total above the grid; it counts up as the cells fill. Default `true`. */
  showTotal?: boolean;
  /** Show month names above the grid. Default `true`. */
  showMonthLabels?: boolean;
  /** Show every other weekday name beside the grid. Default `true`. */
  showWeekdayLabels?: boolean;
  /** Show the less-to-more color legend. Default `true`. */
  showLegend?: boolean;
  /** Legend label before the lightest color. Default `"Less"`. */
  lessLabel?: string;
  /** Legend label after the darkest color. Default `"More"`. */
  moreLabel?: string;
  /** Twelve month names, January first. Default English abbreviations. */
  monthNames?: string[];
  /** Seven weekday names, Sunday first. Default English abbreviations. */
  weekdayNames?: string[];
  /** Order the cells appear in: `"diagonal"` sweeps from the top-left corner, `"columns"` one week after another. Default `"diagonal"`. */
  sweep?: "diagonal" | "columns";
  /** Easing of each cell's pop-in. Default `"easeOutBack"`. */
  easing?: EasingName;
};

export type HeatmapCell = {
  /** Week column, 0 = first. */
  week: number;
  /** Row inside the week, 0 = `weekStart`. */
  row: number;
  count: number;
  /** 0 = no activity, 1..levels. */
  level: number;
  /** ISO date. */
  date: string;
  opacity: number;
  scale: number;
};

export type ContributionHeatmapState = {
  weeks: number;
  cells: HeatmapCell[];
  /** Background of each level, index 0 = empty. */
  palette: string[];
  months: Array<{ text: string; week: number }>;
  weekdays: Array<{ text: string; row: number }>;
  frameOpacity: number;
  total: { text: string; opacity: number };
  legendOpacity: number;
  description: string;
};

/** The level (0..levels) of a count when the busiest day has `max`. */
export function heatLevel(count: number, max: number, levels: number): number {
  if (count <= 0 || max <= 0) return 0;
  return Math.max(1, Math.min(levels, Math.ceil((count / max) * levels)));
}

/** Pure state of a calendar heatmap that fills in cell by cell. */
export function contributionHeatmapState(
  progress: number,
  p: ContributionHeatmapProps,
): ContributionHeatmapState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const levels = Math.max(1, Math.round(p.levels ?? 4));
  const start = daysFromCivil(parseIsoDate(p.startDate) ?? { year: 1970, month: 1, day: 1 });
  const firstRow = p.weekStart === "sunday" ? 0 : 1;
  const offset = (weekday(start) - firstRow + 7) % 7;
  const values = p.values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const busiestCount = Math.max(0, ...values);
  const max = p.max !== undefined && p.max > 0 ? p.max : busiestCount;
  const total = values.reduce((a, b) => a + b, 0);
  const weeks = Math.max(1, Math.ceil((offset + values.length) / 7));
  const monthNames = p.monthNames?.length === 12 ? p.monthNames : MONTH_NAMES;
  const weekdayNames = p.weekdayNames?.length === 7 ? p.weekdayNames : WEEKDAY_NAMES;

  const frameOpacity = ease(segment(prog, 0, 0.15));
  const draw = segment(prog, 0.08, 0.92);
  const span = p.sweep === "columns" ? weeks : weeks + 6;
  const cells = values.map((count, i): HeatmapCell => {
    const slot = offset + i;
    const week = Math.floor(slot / 7);
    const row = slot % 7;
    const order = (p.sweep === "columns" ? week : week + row) / Math.max(1, span - 1);
    const t = segment(draw, order * 0.78, order * 0.78 + 0.22);
    return {
      week,
      row,
      count,
      level: heatLevel(count, max, levels),
      date: isoOf(start + i),
      opacity: clamp01(t * 3),
      scale: t === 0 ? 0.4 : 0.4 + 0.6 * ease(t, p.easing ?? "easeOutBack"),
    };
  });

  // A month label sits over the week column holding its 1st (the first month's over column 0).
  // A label closer than two columns to the next one is dropped, so names never overlap.
  const starts: ContributionHeatmapState["months"] = [];
  for (let i = 0; i < values.length; i++) {
    const d = civilFromDays(start + i);
    if (i === 0 || d.day === 1) {
      starts.push({ text: monthNames[d.month - 1]!, week: Math.floor((offset + i) / 7) });
    }
  }
  const months = starts.filter((m, k) => {
    const next = starts[k + 1];
    return (next ? next.week - m.week >= 2 : true) && (m.week < weeks - 1 || weeks === 1);
  });

  const color = resolveColor(p.color, "primary");
  const palette = [
    "color-mix(in srgb, var(--fk-muted) 16%, transparent)",
    ...Array.from({ length: levels }, (_, k) =>
      k === levels - 1 ? color : tint(color, Math.round(25 + (75 * k) / Math.max(1, levels - 1))),
    ),
  ];

  const unit = p.unit ?? "contributions";
  const totalText = (n: number) => [fmt(n), unit, p.period].filter(Boolean).join(" ");
  const busiest = values.indexOf(busiestCount);
  const first = isoOf(start);
  const last = isoOf(start + Math.max(0, values.length - 1));
  return {
    weeks,
    cells,
    palette,
    months,
    weekdays: [1, 3, 5].map((row) => ({
      text: weekdayNames[(row + firstRow) % 7]!,
      row,
    })),
    frameOpacity,
    total: {
      text: totalText(Math.round(total * ease(draw, "easeInOutCubic"))),
      opacity: frameOpacity,
    },
    legendOpacity: ease(segment(prog, 0.85, 1)),
    description:
      `Calendar heatmap. ${totalText(total)} from ${first} to ${last}` +
      (busiestCount > 0
        ? `; busiest day ${isoOf(start + busiest)} with ${fmt(busiestCount)}.`
        : "."),
  };
}

function isoOf(days: number): string {
  return formatIsoDate(civilFromDays(days));
}
