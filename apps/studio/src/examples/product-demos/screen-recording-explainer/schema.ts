import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** An area of the recording, as fractions of its width and height (0..1). */
const region = z
  .object({
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    width: z.number().min(0.05).max(1),
    height: z.number().min(0.05).max(1),
    label: z.string().min(1).max(40),
  })
  .refine((r) => r.x + r.width <= 1.001 && r.y + r.height <= 1.001, "stays inside the recording");

export const screenRecordingSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  product: z.string().min(1).max(24),
  title: z.string().min(1).max(40),
  eyebrow: z.string().min(1).max(40),
  /** Always on screen: invented numbers must say so. */
  dataNote: z.string().min(1).max(60),
  /** The screen recording, in this example's folder (16:10, at least 14 seconds). */
  recording: z.string().regex(/^[\w.-]+\.(mp4|webm|mov)$/, "a video file name"),
  /** Where the camera zooms while the recording plays, in order. */
  zoom: z.array(region).min(1).max(5),
  /** What's lit up and labeled afterwards, on the recording's last frame. */
  spotlights: z.array(region).min(1).max(5),
  /** The voice-over's words with their times (ms from the start), Whisper-style. */
  narration: z
    .array(
      z.object({
        text: z.string().min(1),
        startMs: z.number().min(0),
        endMs: z.number().min(0),
      }),
    )
    .min(1),
  outro: z.object({ headline: z.string().min(1).max(40), url: z.string().min(1).max(40) }),
});

export type ScreenRecordingProps = z.infer<typeof screenRecordingSchema>;

/** Scenes, in seconds: title, the recording with zooms, spotlights on its last frame, the end. */
export const SCENES = { title: 3, zoom: 14, spotlight: 10, outro: 3 } as const;
export const SECONDS = SCENES.title + SCENES.zoom + SCENES.spotlight + SCENES.outro;
