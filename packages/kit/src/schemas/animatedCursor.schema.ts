import { z } from "zod";
import { defineProps, zColorValue, zEasing } from "./shared.js";

export const animatedCursorSchema = z.object({
  waypoints: z
    .array(
      z.object({
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
        click: z.boolean().optional(),
        pause: z.number().min(0).max(5).optional(),
      }),
    )
    .min(1),
  color: zColorValue().default("accent"),
  size: z.number().int().min(12).max(80).default(28),
  easing: zEasing().default("easeInOutCubic"),
});

export const animatedCursorProps = defineProps({
  component: "AnimatedCursor",
  schema: animatedCursorSchema,
  defaults: {
    waypoints: [
      { x: 58, y: 88 },
      { x: 12, y: 30, click: true, pause: 0.4 },
      { x: 90, y: 8.5, click: true },
    ],
    size: 34,
  },
  timing: { duration: 3.2, delay: 0.5 },
  meta: {
    waypoints: { label: "Waypoints", group: "Data", help: "Positions in % of the parent" },
    "waypoints[].x": { label: "x (%)", step: 0.5 },
    "waypoints[].y": { label: "y (%)", step: 0.5 },
    "waypoints[].click": { label: "Click" },
    "waypoints[].pause": { label: "Pause", step: 0.1 },
    color: { label: "Click color", group: "Style" },
    size: { label: "Size (px)", group: "Style", step: 1 },
    easing: { label: "Easing", group: "Timing" },
  },
});
