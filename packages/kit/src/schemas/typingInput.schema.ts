import { z } from "zod";
import { defineProps, zSeed } from "./shared.js";

export const typingInputSchema = z.object({
  text: z.string(),
  placeholder: z.string().optional(),
  label: z.string().optional(),
  buttonLabel: z.string().optional(),
  icon: z.enum(["none", "search", "mail", "sparkle"]).default("none"),
  humanize: z.boolean().default(true),
  seed: zSeed().default(1),
});

export const typingInputProps = defineProps({
  component: "TypingInput",
  schema: typingInputSchema,
  defaults: {
    label: "Work email",
    placeholder: "you@company.com",
    text: "ada@northwind.io",
    icon: "mail",
    buttonLabel: "Join waitlist",
  },
  timing: { duration: 3, delay: 0.1 },
  meta: {
    text: { label: "Typed text", group: "Content" },
    placeholder: { label: "Placeholder", group: "Content" },
    label: { label: "Field label", group: "Content" },
    buttonLabel: { label: "Button", group: "Content", help: "Empty: no button" },
    icon: { label: "Icon", group: "Style" },
    humanize: { label: "Human rhythm", group: "Timing" },
    seed: { label: "Rhythm seed", group: "Timing", range: [0, 100], step: 1 },
  },
});
