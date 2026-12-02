import { z } from "zod";
import { defineProps, zEasing, zLongText, zRevealEffect, zTextTag } from "./shared.js";

export const wordRevealSchema = z.object({
  text: zLongText(),
  by: z.enum(["word", "letter"]).default("word"),
  effect: zRevealEffect().default("rise"),
  overlap: z.number().min(0).max(1).default(0.85),
  easing: zEasing().default("easeOutCubic"),
  as: zTextTag().default("p"),
});

export const wordRevealProps = defineProps({
  component: "WordReveal",
  schema: wordRevealSchema,
  defaults: { text: "Ship your launch video before lunch.", as: "h2" },
  timing: { duration: 1.6, delay: 0.1 },
  meta: {
    text: { label: "Text", group: "Content", control: "textarea" },
    by: { label: "Reveal by", group: "Style" },
    effect: { label: "Effect", group: "Style" },
    overlap: { label: "Overlap", group: "Timing", step: 0.05 },
    easing: { label: "Easing", group: "Timing" },
    as: { label: "HTML tag", group: "Content" },
  },
});
