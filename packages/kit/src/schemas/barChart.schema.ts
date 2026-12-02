import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const barChartSchema = z.object({
  data: z.array(z.object({ label: z.string(), value: z.number() })).min(1),
  ...numberFormatShape,
  orientation: z.enum(["vertical", "horizontal"]).default("vertical"),
  color: zColorValue().default("primary"),
  multicolor: z.boolean().default(false),
  max: z.number().positive().optional(),
  showValues: z.boolean().default(true),
  showLabels: z.boolean().default(true),
  showGrid: z.boolean().default(true),
  overlap: z.number().min(0).max(1).default(0.7),
  easing: zEasing().default("easeOutCubic"),
  height: z.number().int().min(80).max(800).default(240),
  ariaLabel: z.string().optional(),
});

export const barChartProps = defineProps({
  component: "BarChart",
  schema: barChartSchema,
  defaults: {
    data: [
      { label: "Jan", value: 420 },
      { label: "Feb", value: 580 },
      { label: "Mar", value: 510 },
      { label: "Apr", value: 760 },
      { label: "May", value: 890 },
      { label: "Jun", value: 1140 },
    ],
    height: 440,
  },
  timing: { duration: 2, delay: 0.1 },
  meta: {
    data: { label: "Bars", group: "Data" },
    "data[].label": { label: "Label" },
    "data[].value": { label: "Value", range: [0, 2000], step: 10 },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    orientation: { label: "Orientation", group: "Style" },
    color: { label: "Bar color", group: "Style" },
    multicolor: { label: "Multicolor", group: "Style" },
    max: { label: "Axis max", group: "Data", range: [0, 5000], step: 10, help: "Empty: auto" },
    showValues: { label: "Show values", group: "Style" },
    showLabels: { label: "Show labels", group: "Style" },
    showGrid: { label: "Show grid", group: "Style" },
    overlap: { label: "Bar overlap", group: "Timing", step: 0.05 },
    easing: { label: "Easing", group: "Timing" },
    height: { label: "Height (px)", group: "Style", step: 10 },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
