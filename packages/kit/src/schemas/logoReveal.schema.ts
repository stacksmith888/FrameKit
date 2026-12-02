import { z } from "zod";
import { defineProps, zImage } from "./shared.js";

// `children` (a custom logo element, used instead of `logo`) is not part of the schema.
export const logoRevealSchema = z.object({
  logo: zImage().optional(),
  name: z.string().optional(),
  tagline: z.string().optional(),
  layout: z.enum(["stacked", "inline"]).default("stacked"),
  burst: z.boolean().default(true),
});

export const logoRevealProps = defineProps({
  component: "LogoReveal",
  schema: logoRevealSchema,
  defaults: {
    logo: "/templates/logo.svg",
    name: "FrameKit",
    tagline: "Animate once. Ship everywhere.",
  },
  timing: { duration: 2, delay: 0.1 },
  meta: {
    logo: { label: "Logo", group: "Content", control: "image" },
    name: { label: "Name", group: "Content" },
    tagline: { label: "Tagline", group: "Content" },
    layout: { label: "Layout", group: "Style" },
    burst: { label: "Burst", group: "Style" },
  },
});
