import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { citySchema } from "./batch";

export const cityAdSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  brand: z.object({
    name: z.string().min(1).max(20),
    tagline: z.string().min(1).max(40),
    url: z.string().min(1).max(40),
  }),
  /** Always on screen: the service and its prices are made up. */
  note: z.string().max(50),
  /** The city this ad is for: one entry of cities.json. */
  city: citySchema,
});

export type CityAdProps = z.infer<typeof cityAdSchema>;

export const SECONDS = 10;

/** The map around the city: about 24° wide, 16° tall. */
export const mapBoxAround = (c: { lat: number; lng: number }) => ({
  west: c.lng - 12,
  east: c.lng + 12,
  north: Math.min(85, c.lat + 8),
  south: Math.max(-85, c.lat - 8),
});
