import { z } from "zod";
import { defineProps, numberFormatShape, zEasing } from "./shared.js";

export const counterSchema = z.object({
  from: z.number(),
  to: z.number(),
  ...numberFormatShape,
  easing: zEasing().default("easeOutCubic"),
  align: z.enum(["start", "center", "end"]).default("end"),
});

export const counterProps = defineProps({
  component: "Counter",
  schema: counterSchema,
  defaults: { from: 0, to: 128400, prefix: "$" },
  timing: { duration: 2, delay: 0.2 },
  meta: {
    from: { label: "From", group: "Data", range: [0, 1_000_000], step: 1 },
    to: { label: "To", group: "Data", range: [0, 1_000_000], step: 1 },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style", help: "BCP 47 tag, e.g. en-US or de-DE" },
    easing: { label: "Easing", group: "Timing" },
    align: { label: "Digit alignment", group: "Style" },
  },
});
