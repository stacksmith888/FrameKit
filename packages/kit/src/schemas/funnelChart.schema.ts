import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const funnelChartSchema = z.object({
  stages: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.number().min(0),
        color: zColorValue().optional(),
      }),
    )
    .min(2)
    .max(8),
  ...numberFormatShape,
  color: zColorValue().default("primary"),
  multicolor: z.boolean().default(false),
  showConversion: z.boolean().default(true),
  conversionBase: z.enum(["previous", "first"]).default("previous"),
  easing: zEasing().default("easeOutCubic"),
  ariaLabel: z.string().optional(),
});

export const funnelChartProps = defineProps({
  component: "FunnelChart",
  schema: funnelChartSchema,
  defaults: {
    stages: [
      { label: "Site visits", value: 48200 },
      { label: "Signups", value: 6240 },
      { label: "Activated", value: 3910 },
      { label: "Trials", value: 1480 },
      { label: "Paying", value: 612 },
    ],
    multicolor: true,
  },
  timing: { duration: 2.2, delay: 0.1 },
  meta: {
    stages: { label: "Stages", group: "Data" },
    "stages[].label": { label: "Label" },
    "stages[].value": { label: "Value", range: [0, 50000] },
    "stages[].color": { label: "Color", help: "Empty: the funnel's color" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    color: { label: "Color", group: "Style" },
    multicolor: { label: "Chart colors", group: "Style" },
    showConversion: { label: "Conversion", group: "Style" },
    conversionBase: { label: "Conversion from", group: "Data" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
