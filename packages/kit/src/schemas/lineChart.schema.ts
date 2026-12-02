import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const lineChartSchema = z.object({
  series: z
    .array(
      z.object({
        name: z.string(),
        values: z.array(z.number()).min(2),
        color: zColorValue().optional(),
      }),
    )
    .min(1),
  labels: z.array(z.string()).optional(),
  ...numberFormatShape,
  curve: z.enum(["smooth", "linear"]).default("smooth"),
  showDots: z.boolean().default(true),
  // Default depends on the data: on for one series, off for several.
  showArea: z.boolean().optional(),
  showGrid: z.boolean().default(true),
  showEndValue: z.boolean().default(true),
  showLegend: z.boolean().default(true),
  min: z.number().optional(),
  max: z.number().optional(),
  strokeWidth: z.number().min(1).max(12).default(3),
  easing: zEasing().default("easeInOutCubic"),
  height: z.number().int().min(80).max(800).default(240),
  ariaLabel: z.string().optional(),
});

export const lineChartProps = defineProps({
  component: "LineChart",
  schema: lineChartSchema,
  defaults: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
    series: [
      { name: "Revenue", values: [42, 48, 46, 61, 72, 70, 88, 104] },
      { name: "Costs", values: [30, 33, 35, 36, 41, 43, 45, 47] },
    ],
    height: 470,
  },
  timing: { duration: 2.4, delay: 0.1 },
  meta: {
    series: { label: "Series", group: "Data" },
    "series[].name": { label: "Name" },
    "series[].values": { label: "Values", range: [0, 200] },
    "series[].color": { label: "Color", help: "Empty: next chart color" },
    labels: { label: "X labels", group: "Data" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    curve: { label: "Curve", group: "Style" },
    showDots: { label: "Dots", group: "Style" },
    showArea: { label: "Area fill", group: "Style", help: "Empty: on for one series only" },
    showGrid: { label: "Grid", group: "Style" },
    showEndValue: { label: "End value", group: "Style" },
    showLegend: { label: "Legend", group: "Style" },
    min: { label: "Axis min", group: "Data", range: [0, 200], help: "Empty: auto" },
    max: { label: "Axis max", group: "Data", range: [0, 400], help: "Empty: auto" },
    strokeWidth: { label: "Line width", group: "Style", step: 0.5 },
    easing: { label: "Easing", group: "Timing" },
    height: { label: "Height (px)", group: "Style", step: 10 },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
