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

/**
 * A stand-in loudness curve (0..1, 30 samples a second) from the transcript: speech while a
 * word is spoken, near silence between. Deterministic, so every render matches. Only used when
 * there is no audio file; with one, AudioWaveform reads the real loudness from it.
 */
export function envelopeFromTranscript(
  words: PodcastAudiogramProps["transcript"],
  samplesPerSecond = 30,
): number[] {
  const end = words.at(-1)!.endMs + 1000;
  const count = Math.ceil((end / 1000) * samplesPerSecond);
  const noise = (i: number) => {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  return Array.from({ length: count }, (_, i) => {
    const ms = (i / samplesPerSecond) * 1000;
    const w = words.find((x) => ms >= x.startMs && ms <= x.endMs);
    if (!w) return 0.04 + 0.04 * noise(i);
    // Louder in the middle of a word, with some texture.
    const t = (ms - w.startMs) / Math.max(1, w.endMs - w.startMs);
    return Math.min(1, 0.35 + 0.45 * Math.sin(Math.PI * t) + 0.25 * noise(i));
  });
}
