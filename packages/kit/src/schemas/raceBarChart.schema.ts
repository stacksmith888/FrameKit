import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const raceBarChartSchema = z.object({
  periods: z.array(z.string()).min(2).max(60),
  series: z
    .array(
      z.object({
        name: z.string().min(1),
        values: z.array(z.number()).min(2),
        color: zColorValue().optional(),
      }),
    )
    .min(2)
    .max(30),
  top: z.number().int().min(2).max(15).default(8),
  ...numberFormatShape,
  showPeriod: z.boolean().default(true),
  easing: zEasing().default("easeInOutCubic"),
  ariaLabel: z.string().optional(),
});

export const raceBarChartProps = defineProps({
  component: "RaceBarChart",
  schema: raceBarChartSchema,
  defaults: {
    periods: ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"],
    series: [
      { name: "TypeScript", values: [21, 25, 30, 34, 38, 41, 44, 47] },
      { name: "Python", values: [41, 44, 47, 48, 49, 51, 52, 54] },
      { name: "Rust", values: [3, 5, 7, 9, 12, 14, 17, 21] },
      { name: "Go", values: [8, 9, 10, 12, 13, 14, 14, 15] },
      { name: "Java", values: [41, 40, 37, 34, 31, 30, 29, 28] },
      { name: "Kotlin", values: [6, 7, 8, 9, 9, 10, 10, 11] },
      { name: "PHP", values: [26, 24, 21, 19, 18, 17, 15, 14] },
      { name: "Swift", values: [7, 7, 8, 8, 8, 9, 9, 9] },
    ],
    top: 6,
    suffix: "%",
  },
  timing: { duration: 6, delay: 0.2 },
  meta: {
    periods: { label: "Periods", group: "Data" },
    series: { label: "Competitors", group: "Data" },
    "series[].name": { label: "Name" },
    "series[].values": { label: "Values (one per period)", range: [0, 100] },
    "series[].color": { label: "Color", help: "Empty: next chart color" },
    top: { label: "Bars shown", group: "Style" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    showPeriod: { label: "Period label", group: "Style" },
    easing: { label: "Overtake easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
