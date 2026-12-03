import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** Shortest time a name title stays up, so it can be read. */
export const MIN_TITLE_SECONDS = 2.5;

const speaker = z.object({
  name: z.string().min(1).max(40),
  role: z.string().max(60),
  /** When the title appears and leaves, in seconds from the start. */
  fromSeconds: z.number().min(0),
  toSeconds: z.number().min(0),
  /** Which side of the frame the title sits on (opposite the speaker). */
  side: z.enum(["left", "right"]),
});

export const interviewLowerThirdsSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    /**
     * Your interview footage: a URL, or a file in the studio's public/ folder. Empty: a drawn
     * placeholder set, one camera angle per speaker.
     */
    footage: z.string().optional(),
    show: z.object({ name: z.string().min(1).max(40), episode: z.string().max(60) }),
    speakers: z.array(speaker).min(1).max(8),
    durationSeconds: z.number().min(3).max(600),
  })
  .superRefine((p, ctx) => {
    p.speakers.forEach((s, i) => {
      if (s.toSeconds - s.fromSeconds < MIN_TITLE_SECONDS) {
        ctx.addIssue({
          code: "custom",
          path: ["speakers", i, "toSeconds"],
          message: `${s.name}'s title is up for less than ${MIN_TITLE_SECONDS} s`,
        });
      }
      if (s.toSeconds > p.durationSeconds) {
        ctx.addIssue({
          code: "custom",
          path: ["speakers", i, "toSeconds"],
          message: `${s.name}'s title ends after the video (${p.durationSeconds} s)`,
        });
      }
      const prev = p.speakers[i - 1];
      if (prev && s.fromSeconds < prev.toSeconds) {
        ctx.addIssue({
          code: "custom",
          path: ["speakers", i, "fromSeconds"],
          message: `${s.name}'s title starts before ${prev.name}'s has left`,
        });
      }
    });
  });

export type InterviewLowerThirdsProps = z.infer<typeof interviewLowerThirdsSchema>;
