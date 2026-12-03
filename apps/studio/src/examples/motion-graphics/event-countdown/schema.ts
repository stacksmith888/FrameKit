import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const eventCountdownSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  /** The product or event, shown as the eyebrow. */
  brand: z.string().min(1).max(40),
  /** Above the countdown, e.g. "Launch in". */
  headline: z.string().min(1).max(40),
  /** When it happens, as it should read, e.g. "Thursday, March 4 · 17:00 UTC". */
  date: z.string().min(1).max(60),
  /** Counts down from this number to 1, one per second. */
  countFrom: z.number().int().min(3).max(30),
  /** The last card's headline and call to action. */
  finalHeadline: z.string().min(1).max(40),
  cta: z.object({ label: z.string().min(1).max(30), url: z.string().min(1).max(60) }),
  /** What's coming, scrolling along the bottom. */
  ticker: z.array(z.string().min(1).max(40)).min(2).max(12),
});

export type EventCountdownProps = z.infer<typeof eventCountdownSchema>;

/** The timeline, in seconds: intro, the count (one second per number), then the last card. */
export const INTRO_SECONDS = 0.4;
export const FINAL_SECONDS = 1.6;
export const totalSeconds = (p: Pick<EventCountdownProps, "countFrom">) =>
  INTRO_SECONDS + p.countFrom + FINAL_SECONDS;
