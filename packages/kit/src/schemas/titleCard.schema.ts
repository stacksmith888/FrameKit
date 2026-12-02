import { z } from "zod";
import { defineProps, zRevealEffect } from "./shared.js";

export const titleCardSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  eyebrow: z.string().optional(),
  align: z.enum(["center", "left"]).default("center"),
  effect: zRevealEffect().default("rise"),
  showRule: z.boolean().default(true),
});

export const titleCardProps = defineProps({
  component: "TitleCard",
  schema: titleCardSchema,
  defaults: {
    eyebrow: "Launch week · Day 1",
    title: "Charts that animate everywhere",
    subtitle: "One React component, live on your site and rendered to MP4.",
  },
  timing: { duration: 2.2, delay: 0.1 },
  meta: {
    title: { label: "Title", group: "Content" },
    subtitle: { label: "Subtitle", group: "Content" },
    eyebrow: { label: "Eyebrow", group: "Content" },
    align: { label: "Align", group: "Style" },
    effect: { label: "Title effect", group: "Style" },
    showRule: { label: "Rule", group: "Style" },
  },
});
