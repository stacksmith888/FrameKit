import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { customerSchema } from "./batch";

export const yearInReviewBatchSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  brand: z.object({ name: z.string().min(1).max(30), year: z.number().int().min(2000).max(2100) }),
  /** Always on screen: this is sample data about a fictional customer. */
  note: z.string().max(50),
  /** The customer this video is for: one row of customers.csv. */
  customer: customerSchema,
});

export type YearInReviewBatchProps = z.infer<typeof yearInReviewBatchSchema>;

/** Scenes, in seconds: hello, visits, favorite drink, top month, points. */
export const SCENES = { hello: 3, visits: 4, drink: 3.5, month: 3.5, points: 4 } as const;
export const SECONDS = Object.values(SCENES).reduce((a, b) => a + b, 0);

/** "about one visit every 7 days" */
export const visitEvery = (visits: number) => Math.max(1, Math.round(365 / visits));
