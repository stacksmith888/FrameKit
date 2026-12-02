import { z } from "zod";
import { defineProps, numberFormatShape, zEasing } from "./shared.js";

export const kpiCardSchema = z.object({
  label: z.string(),
  value: z.number(),
  ...numberFormatShape,
  from: z.number().default(0),
  delta: z.number().optional(),
  deltaSuffix: z.string().default("%"),
  deltaDecimals: z.number().int().min(0).max(4).default(1),
  invertDelta: z.boolean().default(false),
  deltaLabel: z.string().optional(),
  sparkline: z.array(z.number()).optional(),
  easing: zEasing().default("easeOutCubic"),
});

export const kpiCardProps = defineProps({
  component: "KpiCard",
  schema: kpiCardSchema,
  defaults: {
    label: "MRR",
    value: 48200,
    prefix: "$",
    delta: 12.4,
    deltaLabel: "vs May",
    sparkline: [31, 33, 32, 36, 39, 41, 44, 48],
  },
  timing: { duration: 2, delay: 0 },
  meta: {
    label: { label: "Label", group: "Content" },
    value: { label: "Value", group: "Data", range: [0, 100_000], step: 100 },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    from: { label: "Count from", group: "Data", range: [0, 100_000], step: 100 },
    delta: { label: "Change", group: "Data", range: [-50, 50], step: 0.1 },
    deltaSuffix: { label: "Change suffix", group: "Content" },
    deltaDecimals: { label: "Change decimals", group: "Data" },
    invertDelta: { label: "Lower is better", group: "Data" },
    deltaLabel: { label: "Change label", group: "Content" },
    sparkline: { label: "Sparkline", group: "Data" },
    easing: { label: "Easing", group: "Timing" },
  },
});
