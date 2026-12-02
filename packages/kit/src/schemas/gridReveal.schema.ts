import { z } from "zod";
import { defineProps, zEnterEffect, zSeed } from "./shared.js";

// Items are React nodes. The schema holds one text per cell; the "card" slot draws each as a
// card (see SLOTS in shared.tsx).
export const gridRevealSchema = z.object({
  items: z.array(z.string()).min(1),
  columns: z.number().int().min(1).max(8).default(3),
  pattern: z.enum(["rows", "columns", "diagonal", "center", "random"]).default("diagonal"),
  effect: zEnterEffect().default("zoom"),
  spread: z.number().min(0).max(1).default(0.6),
  seed: zSeed().default(1),
  gap: z.string().default("1em"),
});

export const gridRevealProps = defineProps({
  component: "GridReveal",
  schema: gridRevealSchema,
  defaults: {
    columns: 4,
    items: ["Charts", "Counters", "Text", "Mockups", "Cursor", "Code", "Layout", "Brand"],
    gap: "24px",
  },
  timing: { duration: 1.8, delay: 0.1 },
  meta: {
    items: { label: "Cells", group: "Content", slot: "card" },
    columns: { label: "Columns", group: "Style", step: 1 },
    pattern: { label: "Order", group: "Timing" },
    effect: { label: "Effect", group: "Style" },
    spread: { label: "Spread", group: "Timing", step: 0.05 },
    seed: { label: "Random seed", group: "Timing", range: [0, 100], step: 1 },
    gap: { label: "Gap", group: "Style", help: 'CSS length, e.g. "1em"' },
  },
});
