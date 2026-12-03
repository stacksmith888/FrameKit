import { z } from "zod";
import { MAP_REGIONS } from "../core/geo.js";
import { defineProps, zColorValue, zEasing } from "./shared.js";

const REGIONS = Object.keys(MAP_REGIONS) as [
  keyof typeof MAP_REGIONS,
  ...(keyof typeof MAP_REGIONS)[],
];

export const mapPinsSchema = z.object({
  pins: z
    .array(
      z.object({
        label: z.string().min(1),
        lon: z.number().min(-180).max(180),
        lat: z.number().min(-90).max(90),
        detail: z.string().optional(),
        color: zColorValue().optional(),
      }),
    )
    .min(1)
    .max(40),
  region: z.enum(REGIONS).default("world"),
  routes: z
    .array(z.object({ from: z.number().int().min(0), to: z.number().int().min(0) }))
    .optional(),
  multicolor: z.boolean().default(false),
  showLabels: z.boolean().default(true),
  landColor: zColorValue().optional(),
  order: z.enum(["listed", "west-east"]).default("listed"),
  easing: zEasing().default("easeOutBack"),
  ariaLabel: z.string().optional(),
});

export const mapPinsProps = defineProps({
  component: "MapPins",
  schema: mapPinsSchema,
  defaults: {
    pins: [
      { label: "San Francisco", lon: -122.42, lat: 37.77, detail: "HQ" },
      { label: "New York", lon: -74.01, lat: 40.71, detail: "412 customers" },
      { label: "São Paulo", lon: -46.63, lat: -23.55, detail: "128 customers" },
      { label: "London", lon: -0.13, lat: 51.51, detail: "356 customers" },
      { label: "Lagos", lon: 3.38, lat: 6.52, detail: "74 customers" },
      { label: "Bangalore", lon: 77.59, lat: 12.97, detail: "203 customers" },
      { label: "Tokyo", lon: 139.69, lat: 35.69, detail: "167 customers" },
      { label: "Sydney", lon: 151.21, lat: -33.87, detail: "98 customers" },
    ],
  },
  timing: { duration: 2.8, delay: 0.1 },
  meta: {
    pins: { label: "Pins", group: "Data" },
    "pins[].label": { label: "Label" },
    "pins[].lon": { label: "Longitude", range: [-180, 180], step: 0.01 },
    "pins[].lat": { label: "Latitude", range: [-90, 90], step: 0.01 },
    "pins[].detail": { label: "Detail" },
    "pins[].color": { label: "Color", help: "Empty: primary" },
    region: { label: "Region", group: "Data" },
    routes: { label: "Routes", group: "Data", help: "Lines between pins, by pin number from 0" },
    "routes[].from": { label: "From pin", range: [0, 39], step: 1 },
    "routes[].to": { label: "To pin", range: [0, 39], step: 1 },
    multicolor: { label: "Chart colors", group: "Style" },
    showLabels: { label: "Labels", group: "Style" },
    landColor: { label: "Land color", group: "Style", help: "Empty: faint foreground" },
    order: { label: "Order", group: "Timing" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
