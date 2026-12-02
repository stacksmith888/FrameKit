import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const comparisonBarsSchema = z.object({
  items: z
    .array(z.object({ label: z.string(), before: z.number().min(0), after: z.number().min(0) }))
    .min(1),
  ...numberFormatShape,
  beforeLabel: z.string().default("Before"),
  afterLabel: z.string().default("After"),
  beforeColor: zColorValue().default("muted"),
  afterColor: zColorValue().default("primary"),
  max: z.number().positive().optional(),
  showValues: z.boolean().default(true),
  showChange: z.boolean().default(true),
  lowerIsBetter: z.boolean().default(false),
  easing: zEasing().default("easeOutCubic"),
  ariaLabel: z.string().optional(),
});

export const comparisonBarsProps = defineProps({
  component: "ComparisonBars",
  schema: comparisonBarsSchema,
  defaults: {
    beforeLabel: "Hand-made in After Effects",
    afterLabel: "With FrameKit",
    suffix: "h",
    lowerIsBetter: true,
    items: [
      { label: "Launch video", before: 26, after: 4 },
      { label: "Monthly stats recap", before: 9, after: 1 },
      { label: "Changelog clip", before: 6, after: 1 },
    ],
  },
  timing: { duration: 2.6, delay: 0.1 },
  meta: {
    items: { label: "Rows", group: "Data" },
    "items[].label": { label: "Label" },
    "items[].before": { label: "Before", range: [0, 50], step: 1 },
    "items[].after": { label: "After", range: [0, 50], step: 1 },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    beforeLabel: { label: "Before legend", group: "Content" },
    afterLabel: { label: "After legend", group: "Content" },
    beforeColor: { label: "Before color", group: "Style" },
    afterColor: { label: "After color", group: "Style" },
    max: { label: "Axis max", group: "Data", range: [0, 100], help: "Empty: auto" },
    showValues: { label: "Show values", group: "Style" },
    showChange: { label: "Show change", group: "Style" },
    lowerIsBetter: { label: "Lower is better", group: "Data" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
