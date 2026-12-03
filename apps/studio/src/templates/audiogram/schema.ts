import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

const wordSchema = z.object({
  word: z.string().min(1),
  startMs: z.number().min(0),
  endMs: z.number().min(0),
});

export const audiogramSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  show: z.object({
    name: z.string().min(1).describe("The podcast or show"),
    episode: z.string().min(1).describe("Episode title"),
    cover: imageSchema.optional().describe("Square cover art. Empty: the show's initials"),
    label: z.string().optional().describe('Small line above, e.g. "Episode 42"'),
  }),
  audio: z
    .string()
    .optional()
    .describe(
      "The clip's audio: a file in public/ or a URL. It plays, and the waveform is computed from it. Empty: silent, with a waveform shaped by the transcript",
    ),
  transcript: z
    .array(wordSchema)
    .min(1)
    .max(400)
    .describe("Word timings of the clip, e.g. from Whisper; 0 ms is the start of the audio"),
  captionStyle: z.enum(["pill", "color", "scale"]).optional().describe("Default pill"),
  cta: z.object({
    headline: z.string().min(1),
    subline: z.string().optional(),
  }),
});

export type AudiogramProps = z.infer<typeof audiogramSchema>;

export const audiogramSample: AudiogramProps = {
  theme: "midnight",
  show: {
    name: "Shipping Hours",
    episode: "Why we rewrote our editor",
    label: "Episode 42",
  },
  transcript: [
    { word: "The", startMs: 200, endMs: 330 },
    { word: "old", startMs: 330, endMs: 560 },
    { word: "editor", startMs: 560, endMs: 980 },
    { word: "worked,", startMs: 980, endMs: 1500 },
    { word: "but", startMs: 1800, endMs: 1960 },
    { word: "every", startMs: 1960, endMs: 2240 },
    { word: "new", startMs: 2240, endMs: 2420 },
    { word: "feature", startMs: 2420, endMs: 2800 },
    { word: "took", startMs: 2800, endMs: 3020 },
    { word: "twice", startMs: 3020, endMs: 3380 },
    { word: "as", startMs: 3380, endMs: 3500 },
    { word: "long", startMs: 3500, endMs: 3760 },
    { word: "as", startMs: 3760, endMs: 3880 },
    { word: "the", startMs: 3880, endMs: 3980 },
    { word: "last", startMs: 3980, endMs: 4400 },
    { word: "one.", startMs: 4400, endMs: 4900 },
    { word: "So", startMs: 5400, endMs: 5600 },
    { word: "we", startMs: 5600, endMs: 5720 },
    { word: "stopped,", startMs: 5720, endMs: 6200 },
    { word: "wrote", startMs: 6400, endMs: 6660 },
    { word: "down", startMs: 6660, endMs: 6900 },
    { word: "what", startMs: 6900, endMs: 7080 },
    { word: "people", startMs: 7080, endMs: 7400 },
    { word: "actually", startMs: 7400, endMs: 7820 },
    { word: "do", startMs: 7820, endMs: 7980 },
    { word: "all", startMs: 7980, endMs: 8160 },
    { word: "day,", startMs: 8160, endMs: 8600 },
    { word: "and", startMs: 8900, endMs: 9040 },
    { word: "built", startMs: 9040, endMs: 9320 },
    { word: "only", startMs: 9320, endMs: 9620 },
    { word: "that.", startMs: 9620, endMs: 10200 },
  ],
  cta: {
    headline: "Listen to the full episode",
    subline: "shippinghours.fm/42",
  },
};
