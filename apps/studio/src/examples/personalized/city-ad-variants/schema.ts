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
