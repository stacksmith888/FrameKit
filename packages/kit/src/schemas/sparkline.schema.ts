import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const sparklineSchema = z.object({
  values: z.array(z.number()).min(2),
  ...numberFormatShape,
  color: zColorValue().default("primary"),
  trendColor: z.boolean().default(false),
  invert: z.boolean().default(false),
  showArea: z.boolean().default(true),
  showEndDot: z.boolean().default(true),
  showMinMax: z.boolean().default(false),
  includeZero: z.boolean().default(false),
  curve: z.enum(["smooth", "linear"]).default("smooth"),
  strokeWidth: z.number().min(0.5).max(8).default(2),
  easing: zEasing().default("easeInOutCubic"),
  width: z.string().default("8em"),
  height: z.string().default("2.5em"),
  ariaLabel: z.string().optional(),
});

export const sparklineProps = defineProps({
  component: "Sparkline",
  schema: sparklineSchema,
  defaults: {
    values: [31, 34, 33, 38, 41, 39, 45, 48, 47, 53, 58, 64],
    trendColor: true,
    showMinMax: true,
    width: "100%",
    height: "8em",
  },
  timing: { duration: 1.4, delay: 0.1 },
  meta: {
    values: { label: "Values", group: "Data", range: [0, 100] },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    color: { label: "Color", group: "Style" },
    trendColor: { label: "Color by trend", group: "Style" },
    invert: { label: "Lower is better", group: "Style" },
    showArea: { label: "Area fill", group: "Style" },
    showEndDot: { label: "End dot", group: "Style" },
    showMinMax: { label: "Min and max dots", group: "Style" },
    includeZero: { label: "Include zero", group: "Data" },
    curve: { label: "Curve", group: "Style" },
    strokeWidth: { label: "Line width", group: "Style", step: 0.5 },
    easing: { label: "Easing", group: "Timing" },
    width: { label: "Width", group: "Style", help: "CSS length, e.g. 8em or 100%" },
    height: { label: "Height", group: "Style", help: "CSS length" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
