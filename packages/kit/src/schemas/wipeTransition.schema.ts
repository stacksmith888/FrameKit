import { z } from "zod";
import { defineProps, zEasing, zImage } from "./shared.js";

// `from` and `to` are any React content; the schema holds image URLs that the "image" slot draws.
export const wipeTransitionSchema = z.object({
  from: zImage(),
  to: zImage(),
  direction: z.enum(["left", "right", "up", "down"]).default("right"),
  shape: z.enum(["linear", "circle"]).default("linear"),
  edge: z.boolean().default(true),
  easing: zEasing().default("easeInOutCubic"),
});

export const wipeTransitionProps = defineProps({
  component: "WipeTransition",
  schema: wipeTransitionSchema,
  defaults: { from: "/templates/dashboard-legacy.svg", to: "/templates/dashboard.svg" },
  timing: { duration: 1.4, delay: 0.4 },
  meta: {
    from: { label: "From", group: "Content", control: "image", slot: "image" },
    to: { label: "To", group: "Content", control: "image", slot: "image" },
    direction: { label: "Direction", group: "Style" },
    shape: { label: "Shape", group: "Style" },
    edge: { label: "Edge line", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
  },
});
