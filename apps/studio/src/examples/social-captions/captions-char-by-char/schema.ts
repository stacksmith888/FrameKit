import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** Whisper-style word timestamps: each word with its start and end in ms. */
export const transcriptSchema = z
  .array(
    z.object({
      text: z.string().min(1).max(30),
      startMs: z.number().min(0),
      endMs: z.number().min(0),
    }),
  )
  .min(1)
  .superRefine((words, ctx) => {
    words.forEach((w, i) => {
      if (w.endMs < w.startMs) {
        ctx.addIssue({
          code: "custom",
          path: [i, "endMs"],
          message: `"${w.text}" ends before it starts`,
        });
      }
      const prev = words[i - 1];
      if (prev && w.startMs < prev.startMs) {
        ctx.addIssue({
          code: "custom",
          path: [i, "startMs"],
          message: `"${w.text}" starts before the word ahead of it`,
        });
      }
    });
  });

export const charByCharSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  /** The word being typed, and the caret. */
  accent: zColor(),
  /** The account name shown at the top. */
  channel: z.string().min(1).max(30),
  /** Small print under it, e.g. that the transcript is a sample. */
  note: z.string().max(40),
  /** Three colors the background drifts between. */
  gradient: z.tuple([zColor(), zColor(), zColor()]),
  transcript: transcriptSchema,
});

export type CharByCharProps = z.infer<typeof charByCharSchema>;

/** The video runs to the last word plus a second, rounded up to a tenth of a second. */
export const secondsFor = (p: Pick<CharByCharProps, "transcript">) =>
  Math.ceil((p.transcript.at(-1)!.endMs + 1000) / 100) / 10;
