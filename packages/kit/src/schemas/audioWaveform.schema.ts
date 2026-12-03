import { z } from "zod";
import { createRandom } from "../core/random.js";
import { defineProps, zColorValue } from "./shared.js";

/**
 * A speech-like loudness envelope: syllables in words, short pauses between them. Seeded, so
 * it is the same everywhere. For samples and demos without an audio file.
 */
export function sampleSpeechEnvelope(seconds = 8, samplesPerSecond = 30, seed = 3): number[] {
  const rnd = createRandom(seed);
  const n = Math.round(seconds * samplesPerSecond);
  const out = new Array<number>(n).fill(0);
  let i = Math.round(0.15 * samplesPerSecond);
  while (i < n) {
    // A word of 1 to 4 syllables, each 0.12 to 0.25 s, then a 0.05 to 0.4 s pause.
    const syllables = 1 + Math.floor(rnd() * 4);
    for (let s = 0; s < syllables && i < n; s++) {
      const len = Math.round((0.12 + rnd() * 0.13) * samplesPerSecond);
      const peak = 0.45 + rnd() * 0.55;
      for (let k = 0; k < len && i < n; k++, i++) {
        out[i] = Math.round(peak * Math.sin((Math.PI * (k + 0.5)) / len) * 1000) / 1000;
      }
    }
    i += Math.round((0.05 + rnd() * 0.35) * samplesPerSecond);
  }
  return out;
}

export const audioWaveformSchema = z.object({
  samples: z.array(z.number().min(0).max(1)).min(2).max(20000),
  samplesPerSecond: z.number().min(1).max(200).default(30),
  bars: z.number().int().min(4).max(200).default(48),
  mode: z.enum(["live", "track"]).default("live"),
  shape: z.enum(["bars", "mirror"]).default("mirror"),
  windowMs: z.number().min(200).max(20000).default(2400),
  color: zColorValue().default("primary"),
  restColor: zColorValue().optional(),
  minHeight: z.number().min(0).max(1).default(0.06),
  lengthMs: z.number().min(0).optional(),
  width: z.string().default("100%"),
  height: z.string().default("4em"),
  gap: z.number().min(0).max(0.9).default(0.35),
  ariaLabel: z.string().optional(),
});

export const audioWaveformProps = defineProps({
  component: "AudioWaveform",
  schema: audioWaveformSchema,
  defaults: {
    samples: sampleSpeechEnvelope(),
  },
  timing: { duration: 8, delay: 0 },
  meta: {
    samples: {
      label: "Audio",
      group: "Data",
      control: "audio",
      help: "Loudness 0..1 over time; pick an audio file to compute it",
    },
    samplesPerSecond: { label: "Samples per second", group: "Data" },
    bars: { label: "Bars", group: "Style" },
    mode: { label: "Mode", group: "Style" },
    shape: { label: "Shape", group: "Style" },
    windowMs: { label: "Window (ms)", group: "Style", step: 100, help: "Live mode" },
    color: { label: "Color", group: "Style" },
    restColor: { label: "Unplayed color", group: "Style", help: "Track mode; empty: border" },
    minHeight: { label: "Shortest bar", group: "Style", step: 0.01 },
    lengthMs: {
      label: "Clip length (ms)",
      group: "Timing",
      help: "Empty: the audio length",
      range: [0, 60000],
      step: 100,
    },
    width: { label: "Width", group: "Style" },
    height: { label: "Height", group: "Style" },
    gap: { label: "Gap", group: "Style", step: 0.05 },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
