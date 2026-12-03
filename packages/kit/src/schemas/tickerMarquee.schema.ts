import { z } from "zod";
import { defineProps } from "./shared.js";

export const tickerMarqueeSchema = z.object({
  items: z
    .array(
      z.object({
        text: z.string().min(1),
        value: z.string().optional(),
        change: z.number().optional(),
      }),
    )
    .min(1)
    .max(30),
  label: z.string().optional(),
  direction: z.enum(["left", "right"]).default("left"),
  loops: z.number().int().min(1).max(20).default(1),
  copies: z.number().int().min(2).max(8).default(3),
  separator: z.enum(["dot", "slash", "bar", "none"]).default("dot"),
  fadeEdges: z.boolean().default(true),
  fadeIn: z.boolean().default(false),
  ariaLabel: z.string().optional(),
});

export const tickerMarqueeProps = defineProps({
  component: "TickerMarquee",
  schema: tickerMarqueeSchema,
  defaults: {
    label: "Live",
    items: [
      { text: "Signups today", value: "1,284", change: 12.4 },
      { text: "Active teams", value: "8,930", change: 3.1 },
      { text: "Churn", value: "1.8%", change: -0.4 },
      { text: "p95 latency", value: "182 ms", change: -6.2 },
      { text: "MRR", value: "$128.4k", change: 4.7 },
    ],
  },
  timing: { duration: 8, delay: 0 },
  meta: {
    items: { label: "Items", group: "Data" },
    "items[].text": { label: "Text" },
    "items[].value": { label: "Value" },
    "items[].change": { label: "Change (%)", range: [-100, 100], step: 0.1 },
    label: { label: "Tag", group: "Content", help: 'e.g. "LIVE"; empty: none' },
    direction: { label: "Direction", group: "Style" },
    loops: { label: "Loops", group: "Timing", help: "Full scrolls over the duration" },
    copies: { label: "Copies", group: "Style", help: "More for short item lists" },
    separator: { label: "Separator", group: "Style" },
    fadeEdges: { label: "Fade edges", group: "Style" },
    fadeIn: { label: "Fade in", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
