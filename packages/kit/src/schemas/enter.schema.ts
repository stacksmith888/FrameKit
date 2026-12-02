import { z } from "zod";
import { defineProps, zEasing, zEnterEffect } from "./shared.js";

// `children` is any React content; the schema holds a text that the "card" slot draws.
export const enterSchema = z.object({
  children: z.string().optional(),
  effect: zEnterEffect().default("rise"),
  distance: z.number().min(0).max(5).default(1.25),
  easing: zEasing().default("easeOutCubic"),
});

export const enterProps = defineProps({
  component: "Enter",
  schema: enterSchema,
  defaults: { children: "Anything you wrap", effect: "zoom" },
  timing: { duration: 0.9, delay: 0.15 },
  meta: {
    children: { label: "Content", group: "Content", slot: "card" },
    effect: { label: "Effect", group: "Style" },
    distance: { label: "Distance (em)", group: "Style", step: 0.05 },
    easing: { label: "Easing", group: "Timing" },
  },
});
