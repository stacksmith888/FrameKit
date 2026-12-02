import { z } from "zod";
import { defineProps, zImage } from "./shared.js";

// `children` (React content drawn over the screenshot) is not part of the schema.
export const phoneFrameSchema = z.object({
  screenshot: zImage().optional(),
  screenshotAlt: z.string().default(""),
  scroll: z.number().min(0).max(1).default(0),
  enter: z.enum(["rise", "zoom", "fade", "none"]).default("rise"),
  time: z.string().default("9:41"),
  width: z.number().int().min(160).max(600).default(300),
});

export const phoneFrameProps = defineProps({
  component: "PhoneFrame",
  schema: phoneFrameSchema,
  defaults: {
    screenshot: "/templates/phone-insights.svg",
    screenshotAlt: "Mobile insights screen",
    width: 290,
  },
  timing: { duration: 1.4, delay: 0.1 },
  meta: {
    screenshot: { label: "Screenshot", group: "Content", control: "image" },
    screenshotAlt: { label: "Alt text", group: "Content" },
    scroll: { label: "Scroll to", group: "Timing", step: 0.05, help: "0 top, 1 bottom" },
    enter: { label: "Entrance", group: "Style" },
    time: { label: "Status bar time", group: "Content" },
    width: { label: "Width (px)", group: "Style", step: 10 },
  },
});
