import { z } from "zod";
import { defineProps, zEasing, zLongText, zSeed, zTextTag } from "./shared.js";

export const typewriterSchema = z.object({
  text: zLongText(),
  cursor: z.boolean().default(true),
  hideCursorAtEnd: z.boolean().default(false),
  humanize: z.boolean().default(true),
  seed: zSeed().default(1),
  easing: zEasing().default("linear"),
  as: zTextTag().default("p"),
});

export const typewriterProps = defineProps({
  component: "Typewriter",
  schema: typewriterSchema,
  defaults: { text: "npx shadcn add framekit/bar-chart", as: "span" },
  timing: { duration: 2.6, delay: 0.2 },
  meta: {
    text: { label: "Text", group: "Content", control: "textarea" },
    cursor: { label: "Cursor", group: "Style" },
    hideCursorAtEnd: { label: "Hide cursor at end", group: "Style" },
    humanize: { label: "Human rhythm", group: "Timing" },
    seed: { label: "Rhythm seed", group: "Timing", range: [0, 100], step: 1 },
    easing: { label: "Easing", group: "Timing" },
    as: { label: "HTML tag", group: "Content" },
  },
});
