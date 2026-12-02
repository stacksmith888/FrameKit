import { z } from "zod";
import { defineProps, zColorValue, zEasing, zLongText, zTextTag } from "./shared.js";

export const highlightSweepSchema = z.object({
  text: zLongText(),
  // The component also takes a single string; a list covers both.
  highlight: z.array(z.string()).optional(),
  variant: z.enum(["marker", "underline"]).default("marker"),
  color: zColorValue().default("accent"),
  easing: zEasing().default("easeInOutCubic"),
  as: zTextTag().default("p"),
});

export const highlightSweepProps = defineProps({
  component: "HighlightSweep",
  schema: highlightSweepSchema,
  defaults: {
    text: "FrameKit cut our launch video time in half and our edit rounds to zero.",
    highlight: ["in half", "to zero"],
  },
  timing: { duration: 1.8, delay: 0.2 },
  meta: {
    text: { label: "Text", group: "Content", control: "textarea" },
    highlight: { label: "Highlighted phrases", group: "Content", help: "Empty: the whole text" },
    variant: { label: "Variant", group: "Style" },
    color: { label: "Color", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
    as: { label: "HTML tag", group: "Content" },
  },
});
