// How an entry of cities.json becomes one ad. Read by the studio (schema.ts) and by the batch
// script (pnpm examples:batch city-ad-variants), which runs it with Node's TypeScript type
// stripping: so this file imports nothing but zod.
import { z } from "zod";

/** One city: its name, where it is, the local headline and the (fictional) delivery fee. */
export const citySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, "lowercase letters, digits and - only"),
  city: z.string().min(1).max(20),
  country: z.string().min(1).max(30),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  headline: z.string().min(1).max(44),
  deliveryFee: z.string().min(1).max(10),
});

export type City = z.infer<typeof citySchema>;

export const batch = {
  rows: "cities.json",
  row: citySchema,
  id: (c: City) => c.id,
  slug: (c: City) => c.id,
  props: (c: City) => ({ city: c }),
};
