import { z } from "zod";
import { defineProps, zColorValue } from "./shared.js";

export const dataNoteSchema = z.object({
  text: z.string().min(1).max(120).default("Sample data"),
  color: zColorValue().default("primary"),
  showDot: z.boolean().default(true),
});

export const dataNoteProps = defineProps({
  component: "DataNote",
  schema: dataNoteSchema,
  defaults: { text: "Sample data · fictional company" },
  timing: { duration: 0.6, delay: 0.2 },
  meta: {
    text: { label: "Text", group: "Content" },
    color: { label: "Dot color", group: "Style" },
    showDot: { label: "Dot", group: "Style" },
  },
});
