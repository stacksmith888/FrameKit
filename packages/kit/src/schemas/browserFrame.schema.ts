import { z } from "zod";
import { defineProps, zImage } from "./shared.js";

// `children` (React content drawn over the screenshot) is not part of the schema.
export const browserFrameSchema = z.object({
  screenshot: zImage().optional(),
  screenshotAlt: z.string().default(""),
  scroll: z.number().min(0).max(1).default(0),
  enter: z.enum(["rise", "zoom", "fade", "none"]).default("rise"),
  url: z.string().default("framekit.dev"),
  aspectRatio: z.string().default("16 / 10"),
});

export const browserFrameProps = defineProps({
  component: "BrowserFrame",
  schema: browserFrameSchema,
  defaults: {
    screenshot: "/templates/dashboard.svg",
    screenshotAlt: "Analytics dashboard",
    url: "app.acme.com/overview",
    scroll: 0.3,
  },
  timing: { duration: 1.6, delay: 0.1 },
  meta: {
    screenshot: { label: "Screenshot", group: "Content", control: "image" },
    screenshotAlt: { label: "Alt text", group: "Content" },
    scroll: { label: "Scroll to", group: "Timing", step: 0.05, help: "0 top, 1 bottom" },
    enter: { label: "Entrance", group: "Style" },
    url: { label: "Address bar", group: "Content" },
    aspectRatio: { label: "Aspect ratio", group: "Style", help: 'CSS value, e.g. "16 / 10"' },
  },
});
