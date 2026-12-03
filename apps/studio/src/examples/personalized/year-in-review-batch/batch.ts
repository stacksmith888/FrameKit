// How a row of customers.csv becomes one video. Read by the studio (schema.ts) and by the batch
// script (pnpm examples:batch year-in-review-batch), which runs it with Node's TypeScript type
// stripping: so this file imports nothing but zod.
import { z } from "zod";

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** One customer: a row of customers.csv (numbers arrive as text and are converted). */
export const customerSchema = z.object({
  id: z.string().regex(/^[\w-]+$/, "letters, digits, - and _ only"),
  name: z.string().min(1).max(24),
  visits: z.coerce.number().int().min(1).max(999),
  favorite_drink: z.string().min(1).max(24),
  top_month: z.enum(MONTHS),
  total_points: z.coerce.number().int().min(0).max(999_999),
});

export type Customer = z.infer<typeof customerSchema>;

export const batch = {
  /** The rows, in this folder. */
  rows: "customers.csv",
  row: customerSchema,
  /** The row's id in the manifest. */
  id: (c: Customer) => c.id,
  /** The video's file name, without .mp4. */
  slug: (c: Customer) =>
    `${c.id}-${c.name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`.toLowerCase(),
  /** Props for the row's video, merged over props.json. */
  props: (c: Customer) => ({ customer: c }),
};
