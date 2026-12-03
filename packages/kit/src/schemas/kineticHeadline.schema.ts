import { z } from "zod";
import { defineProps, zColorValue, zEasing, zLongText, zTextTag } from "./shared.js";

export const kineticHeadlineSchema = z.object({
  text: zLongText(),
  emphasis: z.array(z.string().min(1)).max(12).optional(),
  effect: z.enum(["slam", "mask", "slide"]).default("slam"),
  emphasisColor: zColorValue().default("primary"),
  exit: z.boolean().default(false),
  overlap: z.number().min(0).max(1).default(0.55),
  easing: zEasing().optional(),
  as: zTextTag().default("h2"),
  ariaLabel: z.string().optional(),
});

export const kineticHeadlineProps = defineProps({
  component: "KineticHeadline",
  schema: kineticHeadlineSchema,
  defaults: {
    text: "Ship videos\nas fast as code",
    emphasis: ["fast"],
  },
  timing: { duration: 1.8, delay: 0.1 },
  meta: {
    text: { label: "Text", group: "Content", control: "textarea", help: "New line: line break" },
    emphasis: { label: "Emphasized words", group: "Content" },
    effect: { label: "Effect", group: "Style" },
    emphasisColor: { label: "Emphasis color", group: "Style" },
    exit: { label: "Exit at the end", group: "Timing" },
    overlap: { label: "Overlap", group: "Timing", step: 0.05 },
    easing: { label: "Easing", group: "Timing", help: "Empty: per effect" },
    as: { label: "Element", group: "Content" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: the text" },
  },
});
