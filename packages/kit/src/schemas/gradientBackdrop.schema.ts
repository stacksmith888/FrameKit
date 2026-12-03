import { z } from "zod";
import { defineProps, zColorValue } from "./shared.js";

// `children` (content on top) is any React content and isn't part of the schema.
export const gradientBackdropSchema = z.object({
  colors: z.array(zColorValue()).min(1).max(4).default(["primary", "accent"]),
  base: zColorValue().optional(),
  turns: z.number().min(0).max(20).default(1),
  intensity: z.number().min(0).max(1).default(1),
});

export const gradientBackdropProps = defineProps({
  component: "GradientBackdrop",
  schema: gradientBackdropSchema,
  defaults: { colors: ["primary", "accent", "chart-3"], intensity: 0.7 },
  timing: { duration: 10, delay: 0 },
  meta: {
    colors: { label: "Colors", group: "Style", help: "One to four color fields" },
    base: { label: "Base color", group: "Style", help: "Empty: the theme background" },
    turns: { label: "Turns", group: "Timing", step: 0.25, help: "Circles over the animation" },
    intensity: { label: "Intensity", group: "Style", step: 0.05 },
  },
});
