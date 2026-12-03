import { z } from "zod";
import { defineProps, zEasing, zImage } from "./shared.js";

/** A box on the content: fractions of its width and height, from the top left. */
export const focusRegionSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0.01).max(1),
  height: z.number().min(0.01).max(1),
  label: z.string().optional(),
  hold: z.number().min(0).max(10).optional(),
});

// `children` is any React content; the schema holds an image URL that the "image" slot draws.
export const cameraZoomSchema = z.object({
  children: zImage(),
  regions: z.array(focusRegionSchema).min(1).max(12),
  returnToFull: z.boolean().default(true),
  maxZoom: z.number().min(1).max(10).default(4),
  easing: zEasing().default("easeInOutCubic"),
  aspectRatio: z.string().default("16 / 10"),
  ariaLabel: z.string().optional(),
});

export const cameraZoomProps = defineProps({
  component: "CameraZoom",
  schema: cameraZoomSchema,
  defaults: {
    children: "/templates/dashboard.svg",
    regions: [
      { x: 0.03, y: 0.12, width: 0.45, height: 0.3, label: "Revenue" },
      { x: 0.52, y: 0.45, width: 0.45, height: 0.45, label: "Plans" },
    ],
  },
  timing: { duration: 5, delay: 0.1 },
  meta: {
    children: { label: "Content", group: "Content", control: "image", slot: "image" },
    regions: {
      label: "Regions",
      group: "Data",
      control: "regions",
      help: "Drag on the picture to add one",
    },
    "regions[].x": { label: "Left", step: 0.01 },
    "regions[].y": { label: "Top", step: 0.01 },
    "regions[].width": { label: "Width", step: 0.01 },
    "regions[].height": { label: "Height", step: 0.01 },
    "regions[].label": { label: "Label" },
    "regions[].hold": { label: "Hold", step: 0.1 },
    returnToFull: { label: "Zoom out at the end", group: "Timing" },
    maxZoom: { label: "Max zoom", group: "Style", step: 0.5 },
    easing: { label: "Easing", group: "Timing" },
    aspectRatio: { label: "Aspect ratio", group: "Style", help: "Match the content's" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
