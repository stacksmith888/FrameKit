import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const progressRingSchema = z.object({
  value: z.number().min(0).optional(),
  max: z.number().positive().default(100),
  segments: z
    .array(
      z.object({
        label: z.string(),
        value: z.number().min(0),
        color: zColorValue().optional(),
      }),
    )
    .optional(),
  ...numberFormatShape,
  size: z.number().int().min(60).max(600).default(160),
  thickness: z.number().min(2).max(120).optional(),
  color: zColorValue().default("primary"),
  trackColor: zColorValue().default("border"),
  rounded: z.boolean().default(true),
  gap: z.number().min(0).max(20).default(2),
  showValue: z.boolean().default(true),
  label: z.string().optional(),
  centerText: z.string().optional(),
  showLegend: z.boolean().default(true),
  easing: zEasing().default("easeOutCubic"),
  ariaLabel: z.string().optional(),
});

export const progressRingProps = defineProps({
  component: "ProgressRing",
  schema: progressRingSchema,
  defaults: { value: 72, label: "Quarterly goal", suffix: "%", size: 300 },
  timing: { duration: 1.8, delay: 0.1 },
  meta: {
    value: { label: "Value", group: "Data", range: [0, 100], step: 1, help: "Ring mode" },
    max: { label: "Max", group: "Data", range: [1, 1000], step: 1 },
    segments: { label: "Donut slices", group: "Data", help: "Set to switch to donut mode" },
    "segments[].label": { label: "Label" },
    "segments[].value": { label: "Value", range: [0, 1000], step: 1 },
    "segments[].color": { label: "Color", help: "Empty: next chart color" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    size: { label: "Size (px)", group: "Style", step: 10 },
    thickness: { label: "Thickness (px)", group: "Style", step: 1, help: "Empty: size / 10" },
    color: { label: "Color", group: "Style" },
    trackColor: { label: "Track color", group: "Style" },
    rounded: { label: "Rounded ends", group: "Style" },
    gap: { label: "Slice gap", group: "Style", step: 0.5 },
    showValue: { label: "Show value", group: "Style" },
    label: { label: "Label", group: "Content" },
    centerText: { label: "Center text", group: "Content", help: "Replaces the number" },
    showLegend: { label: "Legend", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
