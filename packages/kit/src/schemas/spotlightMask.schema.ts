import { z } from "zod";
import { focusRegionSchema } from "./cameraZoom.schema.js";
import { defineProps, zEasing, zImage } from "./shared.js";

// `children` is any React content; the schema holds an image URL that the "image" slot draws.
export const spotlightMaskSchema = z.object({
  children: zImage(),
  spots: z.array(focusRegionSchema).min(1).max(12),
  shape: z.enum(["rounded", "circle", "rect"]).default("rounded"),
  dim: z.number().min(0).max(1).default(0.62),
  padding: z.number().min(0).max(0.2).default(0.015),
  feather: z.number().min(0).max(5).default(0.8),
  easing: zEasing().default("easeInOutCubic"),
  aspectRatio: z.string().default("16 / 10"),
  ariaLabel: z.string().optional(),
});

export const spotlightMaskProps = defineProps({
  component: "SpotlightMask",
  schema: spotlightMaskSchema,
  defaults: {
    children: "/templates/dashboard.svg",
    spots: [
      { x: 0.03, y: 0.12, width: 0.45, height: 0.3, label: "Live revenue" },
      { x: 0.52, y: 0.45, width: 0.45, height: 0.45, label: "Plan mix at a glance" },
    ],
  },
  timing: { duration: 4.5, delay: 0.1 },
  meta: {
    children: { label: "Content", group: "Content", control: "image", slot: "image" },
    spots: {
      label: "Spots",
      group: "Data",
      control: "regions",
      help: "Drag on the picture to add one",
    },
    "spots[].x": { label: "Left", step: 0.01 },
    "spots[].y": { label: "Top", step: 0.01 },
    "spots[].width": { label: "Width", step: 0.01 },
    "spots[].height": { label: "Height", step: 0.01 },
    "spots[].label": { label: "Caption" },
    "spots[].hold": { label: "Hold", step: 0.1 },
    shape: { label: "Shape", group: "Style" },
    dim: { label: "Dim", group: "Style", step: 0.02 },
    padding: { label: "Padding", group: "Style", step: 0.005 },
    feather: { label: "Soft edge (em)", group: "Style", step: 0.1 },
    easing: { label: "Easing", group: "Timing" },
    aspectRatio: { label: "Aspect ratio", group: "Style", help: "Match the content's" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
