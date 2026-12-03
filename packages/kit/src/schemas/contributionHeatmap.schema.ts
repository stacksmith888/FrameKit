import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const contributionHeatmapSchema = z.object({
  values: z.array(z.number().min(0)).min(1).max(800),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  weekStart: z.enum(["sunday", "monday"]).default("monday"),
  levels: z.number().int().min(1).max(8).default(4),
  max: z.number().positive().optional(),
  color: zColorValue().default("primary"),
  unit: z.string().default("contributions"),
  period: z.string().optional(),
  ...numberFormatShape,
  showTotal: z.boolean().default(true),
  showMonthLabels: z.boolean().default(true),
  showWeekdayLabels: z.boolean().default(true),
  showLegend: z.boolean().default(true),
  lessLabel: z.string().default("Less"),
  moreLabel: z.string().default("More"),
  monthNames: z.array(z.string()).length(12).optional(),
  weekdayNames: z.array(z.string()).length(7).optional(),
  sweep: z.enum(["diagonal", "columns"]).default("diagonal"),
  easing: zEasing().default("easeOutBack"),
  ariaLabel: z.string().optional(),
});

/**
 * A year of plausible daily activity: quieter weekends, a slow start, a busy spring and autumn,
 * a holiday lull. Generated once from a fixed formula, so it is the same everywhere.
 */
export function sampleDailyCounts(days = 365, seed = 7): number[] {
  let state = seed >>> 0;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: days }, (_, i) => {
    // 2026-01-01 is a Thursday: day 0 -> weekday 4.
    const weekend = (i + 4) % 7 === 0 || (i + 4) % 7 === 6;
    const season = 0.55 + 0.45 * Math.sin(((i - 40) / 365) * Math.PI * 2) ** 2;
    const lull = i > 350 || (i > 200 && i < 214) ? 0.25 : 1;
    const base = (weekend ? 1.2 : 7) * season * lull;
    const r = rand();
    return r < (weekend ? 0.55 : 0.12) ? 0 : Math.round(base * (0.4 + r * 1.6));
  });
}

export const contributionHeatmapProps = defineProps({
  component: "ContributionHeatmap",
  schema: contributionHeatmapSchema,
  defaults: {
    startDate: "2026-01-01",
    values: sampleDailyCounts(),
    unit: "commits",
    period: "in 2026",
  },
  timing: { duration: 2.6, delay: 0.1 },
  meta: {
    values: { label: "Daily counts", group: "Data", range: [0, 40] },
    startDate: { label: "First day", group: "Data", help: "YYYY-MM-DD" },
    weekStart: { label: "Week starts on", group: "Style" },
    levels: { label: "Color steps", group: "Style" },
    max: { label: "Scale max", group: "Data", range: [1, 100], help: "Empty: the busiest day" },
    color: { label: "Color", group: "Style" },
    unit: { label: "Unit", group: "Content" },
    period: { label: "Period", group: "Content", help: "After the total, e.g. in 2026" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    showTotal: { label: "Total", group: "Style" },
    showMonthLabels: { label: "Month names", group: "Style" },
    showWeekdayLabels: { label: "Weekday names", group: "Style" },
    showLegend: { label: "Legend", group: "Style" },
    lessLabel: { label: "Legend: less", group: "Content" },
    moreLabel: { label: "Legend: more", group: "Content" },
    monthNames: { label: "Month names", group: "Content", help: "12 names, January first" },
    weekdayNames: { label: "Weekday names", group: "Content", help: "7 names, Sunday first" },
    sweep: { label: "Fill order", group: "Timing" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
