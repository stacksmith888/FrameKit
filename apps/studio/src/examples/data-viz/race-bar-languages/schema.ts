import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const raceBarLanguagesSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    title: z.string().min(1).max(60),
    /** The measure, shown under the title, e.g. "% of new projects using it". */
    subtitle: z.string().min(1).max(80),
    /** Always on screen: where the numbers come from. Invented numbers must say so. */
    dataNote: z.string().min(1).max(60),
    /** One label per period, e.g. years. */
    periods: z.array(z.string().min(1).max(8)).min(2).max(20),
    series: z
      .array(
        z.object({
          name: z.string().min(1).max(20),
          values: z.array(z.number().min(0)),
          color: zColor().optional(),
        }),
      )
      .min(2)
      .max(20),
    /** Bars shown at once. */
    top: z.number().int().min(3).max(10),
    suffix: z.string().max(4),
    /** How long the race spends on each step from one period to the next. */
    secondsPerPeriod: z.number().min(1.2).max(5),
  })
  .superRefine((p, ctx) => {
    p.series.forEach((s, i) => {
      if (s.values.length !== p.periods.length) {
        ctx.addIssue({
          code: "custom",
          path: ["series", i, "values"],
          message: `${s.name} has ${s.values.length} values; there are ${p.periods.length} periods`,
        });
      }
    });
  });

export type RaceBarLanguagesProps = z.infer<typeof raceBarLanguagesSchema>;

/** The timeline, in seconds: the first period on screen, the race, a hold, the closing card. */
export const INTRO_SECONDS = 1.5;
export const HOLD_SECONDS = 1;
export const OUTRO_SECONDS = 3.5;
export const raceSeconds = (p: Pick<RaceBarLanguagesProps, "periods" | "secondsPerPeriod">) =>
  (p.periods.length - 1) * p.secondsPerPeriod;
export const totalSeconds = (p: Pick<RaceBarLanguagesProps, "periods" | "secondsPerPeriod">) =>
  INTRO_SECONDS + raceSeconds(p) + HOLD_SECONDS + OUTRO_SECONDS;

/** The leader in the last period, and where it stood in the first. */
export function leaderOf(p: Pick<RaceBarLanguagesProps, "series" | "periods">) {
  const last = p.periods.length - 1;
  const ranked = (k: number) => [...p.series].sort((a, b) => b.values[k]! - a.values[k]!);
  const leader = ranked(last)[0]!;
  return {
    name: leader.name,
    value: leader.values[last]!,
    firstRank: ranked(0).indexOf(leader) + 1,
    firstPeriod: p.periods[0]!,
    lastPeriod: p.periods[last]!,
  };
}
