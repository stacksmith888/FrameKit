import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const podcastAudiogramSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  show: z.string().min(1).max(30),
  episode: z.string().min(1).max(60),
  speaker: z.object({ name: z.string().min(1).max(30), role: z.string().max(50) }),
  /**
   * The clip's audio: a file in public/ or a URL. null: silent, and the waveform is drawn from
   * the transcript's timings instead (an illustration, not the real loudness).
   */
  audio: z.string().min(1).nullable(),
  /** The clip's words with their times (ms), Whisper-style. */
  transcript: z
    .array(
      z.object({
        text: z.string().min(1).max(30),
        startMs: z.number().min(0),
        endMs: z.number().min(0),
      }),
    )
    .min(1),
});

export type PodcastAudiogramProps = z.infer<typeof podcastAudiogramSchema>;

/** The clip runs to the last word plus a second, rounded up to a tenth of a second. */
export const secondsFor = (p: Pick<PodcastAudiogramProps, "transcript">) =>
  Math.ceil((p.transcript.at(-1)!.endMs + 1000) / 100) / 10;
