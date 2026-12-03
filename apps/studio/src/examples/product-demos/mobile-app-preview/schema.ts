import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const mobileAppSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    app: z.object({
      name: z.string().min(1).max(20),
      url: z.string().min(1).max(40),
      /** Small print under the phone. */
      availability: z.string().min(1).max(50),
    }),
    /** Lines over the phone, each from a time (seconds) until the next. */
    headlines: z
      .array(z.object({ text: z.string().min(1).max(30), from: z.number().min(0).max(18) }))
      .min(1)
      .max(4),
    habits: z
      .array(z.object({ name: z.string().min(1).max(18), detail: z.string().min(1).max(16) }))
      .min(2)
      .max(5),
    streakDays: z.number().int().min(1).max(999),
    /** Habits done per day, shown on the week screen. */
    week: z
      .array(z.object({ day: z.string().min(1).max(4), done: z.number().int().min(0) }))
      .length(7),
    /** The voice-over's words with their times (ms), Whisper-style. */
    narration: z
      .array(
        z.object({ text: z.string().min(1), startMs: z.number().min(0), endMs: z.number().min(0) }),
      )
      .min(1),
  })
  .superRefine((p, ctx) => {
    p.headlines.forEach((h, i) => {
      const until = p.headlines[i + 1]?.from ?? SECONDS;
      if (until - h.from < 1.5) {
        ctx.addIssue({
          code: "custom",
          path: ["headlines", i, "from"],
          message: `"${h.text}" is on screen ${(until - h.from).toFixed(1)} s; give it at least 1.5 s`,
        });
      }
    });
    p.week.forEach((d, i) => {
      if (d.done > p.habits.length) {
        ctx.addIssue({
          code: "custom",
          path: ["week", i, "done"],
          message: `${d.day}: ${d.done} done, but there are ${p.habits.length} habits`,
        });
      }
    });
  });

export type MobileAppProps = z.infer<typeof mobileAppSchema>;

export const SECONDS = 20;
/** Timeline, in seconds: habits tick off, the camera visits the streak, the week screen. */
export const TIMES = { firstTick: 4.4, tickEvery: 0.8, zoom: [7, 13], week: 13.5 } as const;
