import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const tipsListicleSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    title: z.string().min(1).max(40),
    emphasis: z.array(z.string()).max(3),
    tips: z
      .array(
        z.object({
          title: z.string().min(1).max(32),
          detail: z.string().min(1).max(70),
          /** One line of code, if the tip has one. */
          code: z.string().max(56).optional(),
        }),
      )
      .min(2)
      .max(5),
    outro: z.string().min(1).max(50),
    /** The voice-over's words with their times (ms), Whisper-style. */
    narration: z
      .array(
        z.object({ text: z.string().min(1), startMs: z.number().min(0), endMs: z.number().min(0) }),
      )
      .min(1),
  })
  .superRefine((p, ctx) => {
    const end = totalSeconds(p) * 1000;
    const last = p.narration.at(-1)!;
    if (last.endMs > end) {
      ctx.addIssue({
        code: "custom",
        path: ["narration"],
        message: `the narration runs to ${last.endMs} ms; the video ends at ${end} ms`,
      });
    }
  });

export type TipsListicleProps = z.infer<typeof tipsListicleSchema>;

/** The timeline, in seconds: the title, each tip in turn, the recap. */
export const INTRO_SECONDS = 4;
export const TIP_SECONDS = 7.5;
export const OUTRO_SECONDS = 3.5;
export const tipStart = (i: number) => INTRO_SECONDS + i * TIP_SECONDS;
export const totalSeconds = (p: Pick<TipsListicleProps, "tips">) =>
  INTRO_SECONDS + p.tips.length * TIP_SECONDS + OUTRO_SECONDS;
