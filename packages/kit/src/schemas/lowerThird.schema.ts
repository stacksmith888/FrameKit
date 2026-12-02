import { z } from "zod";
import { defineProps } from "./shared.js";

export const lowerThirdSchema = z.object({
  name: z.string(),
  role: z.string().optional(),
  align: z.enum(["left", "right"]).default("left"),
  exit: z.boolean().default(false),
});

export const lowerThirdProps = defineProps({
  component: "LowerThird",
  schema: lowerThirdSchema,
  defaults: { name: "Ada Park", role: "CTO, Northwind" },
  timing: { duration: 1.4, delay: 0.2 },
  meta: {
    name: { label: "Name", group: "Content" },
    role: { label: "Role", group: "Content" },
    align: { label: "Align", group: "Style" },
    exit: { label: "Exit at the end", group: "Timing" },
  },
});
