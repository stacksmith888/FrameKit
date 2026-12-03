import { z } from "zod";
import { defineProps, zColorValue, zEasing } from "./shared.js";

export const segmentedProgressSchema = z.object({
  segments: z.number().int().min(1).max(20).default(4),
  weights: z.array(z.number().min(0)).max(20).optional(),
  thickness: z.number().min(1).max(60).default(8),
  gap: z.number().min(0).max(80).default(10),
  color: zColorValue().default("primary"),
  trackColor: zColorValue().optional(),
  rounded: z.boolean().default(true),
  easing: zEasing().default("linear"),
  ariaLabel: z.string().optional(),
});

export const segmentedProgressProps = defineProps({
  component: "SegmentedProgress",
  schema: segmentedProgressSchema,
  defaults: { segments: 5, thickness: 10, gap: 14 },
  timing: { duration: 6, delay: 0.2 },
  meta: {
    segments: { label: "Segments", group: "Data", help: "e.g. one per tip or step" },
    weights: {
      label: "Relative lengths",
      group: "Data",
      help: "Empty: all the same",
      range: [0, 10],
      step: 0.5,
    },
    thickness: { label: "Thickness (px)", group: "Style", step: 1 },
    gap: { label: "Gap (px)", group: "Style", step: 1 },
    color: { label: "Color", group: "Style" },
    trackColor: { label: "Track color", group: "Style", help: "Empty: faint foreground" },
    rounded: { label: "Rounded ends", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
