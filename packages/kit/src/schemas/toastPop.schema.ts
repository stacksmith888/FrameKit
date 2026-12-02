import { z } from "zod";
import { defineProps } from "./shared.js";

export const toastPopSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  variant: z.enum(["success", "info", "warning", "error"]).default("success"),
  from: z.enum(["top", "bottom", "right"]).default("bottom"),
  exit: z.boolean().default(false),
  showTimer: z.boolean().default(false),
});

export const toastPopProps = defineProps({
  component: "ToastPop",
  schema: toastPopSchema,
  defaults: {
    title: "Deploy finished",
    description: "framekit.dev is live on production.",
    showTimer: true,
  },
  timing: { duration: 2.4, delay: 0.1 },
  meta: {
    title: { label: "Title", group: "Content" },
    description: { label: "Description", group: "Content" },
    variant: { label: "Variant", group: "Style" },
    from: { label: "Slide in from", group: "Style" },
    exit: { label: "Exit at the end", group: "Timing" },
    showTimer: { label: "Timer bar", group: "Style" },
  },
});
