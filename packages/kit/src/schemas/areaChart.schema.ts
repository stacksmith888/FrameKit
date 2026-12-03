import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const areaChartSchema = z.object({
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
  stacked: z.boolean().default(true),
  reveal: z.enum(["rise", "draw"]).default("rise"),
  curve: z.enum(["smooth", "linear"]).default("smooth"),
  showLine: z.boolean().default(true),
  showGrid: z.boolean().default(true),
  showEndValue: z.boolean().default(true),
  showLegend: z.boolean().default(true),
  min: z.number().optional(),
  max: z.number().optional(),
  strokeWidth: z.number().min(0.5).max(12).default(2.5),
  easing: zEasing().default("easeInOutCubic"),
  height: z.number().int().min(80).max(800).default(240),
  ariaLabel: z.string().optional(),
});

export const areaChartProps = defineProps({
  component: "AreaChart",
  schema: areaChartSchema,
  defaults: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    series: [
      {
        name: "Free",
        values: [820, 910, 960, 1100, 1180, 1240, 1310, 1390, 1500, 1580, 1660, 1750],
      },
      { name: "Pro", values: [210, 240, 290, 330, 380, 450, 500, 570, 640, 700, 790, 860] },
      { name: "Team", values: [40, 55, 70, 90, 120, 150, 170, 210, 240, 290, 330, 380] },
    ],
    height: 470,
  },
  timing: { duration: 2.4, delay: 0.1 },
  meta: {
    series: { label: "Series", group: "Data" },
    "series[].name": { label: "Name" },
    "series[].values": { label: "Values", range: [0, 2000] },
    "series[].color": { label: "Color", help: "Empty: next chart color" },
    labels: { label: "X labels", group: "Data" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    stacked: { label: "Stacked", group: "Style" },
    reveal: { label: "Reveal", group: "Timing" },
    curve: { label: "Curve", group: "Style" },
    showLine: { label: "Edge line", group: "Style" },
    showGrid: { label: "Grid", group: "Style" },
    showEndValue: { label: "End value", group: "Style" },
    showLegend: { label: "Legend", group: "Style" },
    min: { label: "Axis min", group: "Data", range: [0, 2000], help: "Empty: auto" },
    max: { label: "Axis max", group: "Data", range: [0, 5000], help: "Empty: auto" },
    strokeWidth: { label: "Line width", group: "Style", step: 0.5 },
    easing: { label: "Easing", group: "Timing" },
    height: { label: "Height (px)", group: "Style", step: 10 },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
