import { z } from "zod";
import { defineProps, zEasing, zImage } from "./shared.js";

// `before` and `after` are any React content; the schema holds image URLs that the "image"
// slot draws.
export const splitCompareSchema = z.object({
  before: zImage(),
  after: zImage(),
  positions: z.array(z.number().min(0).max(1)).min(1).default([1, 0.15, 0.5]),
  easing: zEasing().default("easeInOutCubic"),
  beforeLabel: z.string().default("Before"),
  afterLabel: z.string().default("After"),
});

export const splitCompareProps = defineProps({
  component: "SplitCompare",
  schema: splitCompareSchema,
  defaults: { before: "/templates/dashboard-legacy.svg", after: "/templates/dashboard.svg" },
  timing: { duration: 3.6, delay: 0.2 },
  meta: {
    before: { label: "Before", group: "Content", control: "image", slot: "image" },
    after: { label: "After", group: "Content", control: "image", slot: "image" },
    positions: {
      label: "Divider stops",
      group: "Timing",
      step: 0.05,
      help: "0 shows all of after, 1 all of before",
    },
    easing: { label: "Easing", group: "Timing" },
    beforeLabel: { label: "Before label", group: "Content" },
    afterLabel: { label: "After label", group: "Content" },
  },
});
