import { z } from "zod";
import { defineProps, zEasing, zEnterEffect } from "./shared.js";

// Items are React nodes; plain strings are valid ones, so the schema uses strings directly.
export const staggerListSchema = z.object({
  items: z.array(z.string()).min(1),
  effect: zEnterEffect().default("rise"),
  overlap: z.number().min(0).max(1).default(0.6),
  marker: z.enum(["none", "dot", "check", "number"]).default("none"),
  easing: zEasing().default("easeOutCubic"),
  as: z.enum(["ul", "ol", "div"]).default("ul"),
  gap: z.string().default("0.6em"),
});

export const staggerListProps = defineProps({
  component: "StaggerList",
  schema: staggerListSchema,
  defaults: {
    marker: "check",
    items: [
      "24 animated components",
      "Live on the web, rendered to MP4",
      "5 theme presets with CSS variables",
      "4 ready-made video templates",
    ],
    gap: "0.7em",
  },
  timing: { duration: 1.8, delay: 0.2 },
  meta: {
    items: { label: "Items", group: "Content" },
    effect: { label: "Effect", group: "Style" },
    overlap: { label: "Overlap", group: "Timing", step: 0.05 },
    marker: { label: "Marker", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
    as: { label: "HTML tag", group: "Content" },
    gap: { label: "Gap", group: "Style", help: 'CSS length, e.g. "0.6em"' },
  },
});
