import { resolveColor, type ColorValue } from "./color.js";
import { clamp01, segment } from "./math.js";

export type AudioWaveformProps = {
  /**
   * Loudness of the audio over time, 0..1, evenly spaced at `samplesPerSecond`. Precompute it
   * once (the Remotion component does this from `src`; on the web, see the docs).
   */
  samples: number[];
  /** Samples per second of audio in `samples`. Default `30`. */
  samplesPerSecond?: number;
  /** Number of bars. Default `48`. */
  bars?: number;
  /**
   * `"live"`: the bars show the audio around the current moment and move with it (an
   * audiogram). `"track"`: the whole audio, the part played so far in color, with a playhead.
   * Default `"live"`.
   */
  mode?: "live" | "track";
  /** Bars grow from the bottom, or from the middle both ways. Default `"mirror"`. */
  shape?: "bars" | "mirror";
  /** How much audio the bars span in `"live"` mode, in ms. Default `2400`. */
  windowMs?: number;
  /** Bar color. Default `"primary"`. */
  color?: ColorValue;
  /** Color of the part not played yet in `"track"` mode. Default: the border color. */
  restColor?: ColorValue;
  /** Shortest bar, as a fraction of the height, so silence still shows a line. Default `0.06`. */
  minHeight?: number;
  /** Length the progress spans, in ms. Default: the audio length, `samples.length / samplesPerSecond`. */
  lengthMs?: number;
};

export type AudioWaveformState = {
  timeMs: number;
  /** One bar per entry: height 0..1 of the box, and whether it is played (track mode). */
  bars: Array<{ height: number; played: boolean }>;
  /** Playhead position, 0..1 of the width; null in live mode. */
  playhead: number | null;
  color: string;
  restColor: string;
  opacity: number;
  description: string;
};

/** Length of the audio in ms that `samples` describe. */
export function audioLengthMs(samples: number[], samplesPerSecond = 30): number {
  return (samples.length / Math.max(1e-6, samplesPerSecond)) * 1000;
}

/** Loudness at a time, linearly interpolated between samples; 0 outside the audio. */
export function sampleAt(samples: number[], samplesPerSecond: number, ms: number): number {
  const pos = (ms / 1000) * samplesPerSecond;
  if (pos < 0 || pos > samples.length - 1 || !samples.length) return 0;
  const i = Math.floor(pos);
  const a = samples[i] ?? 0;
  const b = samples[i + 1] ?? a;
  const v = a + (b - a) * (pos - i);
  return Number.isFinite(v) ? clamp01(v) : 0;
}

/**
 * Stand-in loudness samples from timed words, for when there is a transcript but no audio file:
 * one bump per syllable (about three letters) while a word is spoken, silence between words.
 * Deterministic, so every render matches. Pass the result as `samples` (at the same
 * `samplesPerSecond`).
 */
export function samplesFromWords(
  words: Array<{ word: string; startMs: number; endMs: number }>,
  samplesPerSecond = 30,
  /** Silence kept after the last word, in ms. */
  tailMs = 800,
): number[] {
  const end = words.reduce((m, w) => Math.max(m, w.endMs), 0) + tailMs;
  const out = new Array<number>(Math.max(2, Math.ceil((end / 1000) * samplesPerSecond))).fill(0);
  words.forEach((w, k) => {
    const syllables = Math.max(1, Math.round(w.word.replace(/[^\p{L}]/gu, "").length / 3));
    const from = (w.startMs / 1000) * samplesPerSecond;
    const to = (w.endMs / 1000) * samplesPerSecond;
    const span = Math.max(1, to - from);
    // Loudness varies a little from word to word (deterministically).
    const peak = 0.55 + 0.45 * (((k * 37) % 10) / 10);
    for (let i = Math.max(0, Math.floor(from)); i < Math.ceil(to) && i < out.length; i++) {
      const t = (i - from) / span;
      const bump = Math.abs(Math.sin(Math.PI * t * syllables));
      out[i] = Math.max(out[i]!, Math.round(peak * (0.35 + 0.65 * bump) * 1000) / 1000);
    }
  });
  return out;
}

/** Peak loudness over a span of time (so short sounds are not skipped between bars). */
function peakOver(samples: number[], rate: number, fromMs: number, toMs: number): number {
  const from = Math.max(0, Math.floor((fromMs / 1000) * rate));
  const to = Math.min(samples.length - 1, Math.ceil((toMs / 1000) * rate));
  let peak = 0;
  for (let i = from; i <= to; i++) peak = Math.max(peak, clamp01(samples[i] ?? 0));
  return peak;
}

/** Pure state of an audio waveform at a progress through the audio. */
export function audioWaveformState(progress: number, p: AudioWaveformProps): AudioWaveformState {
  const samples = p.samples ?? [];
  const rate = p.samplesPerSecond ?? 30;
  const duration = p.lengthMs ?? audioLengthMs(samples, rate);
  const prog = clamp01(progress);
  const time = prog * duration;
  const count = Math.max(1, Math.round(p.bars ?? 48));
  const min = clamp01(p.minHeight ?? 0.06);
  const lift = (v: number) => min + (1 - min) * v;
  const mode = p.mode ?? "live";
  // Bars grow in over the first 5 % so the first frame is calm.
  const intro = segment(prog, 0, 0.05);

  let bars: AudioWaveformState["bars"];
  if (mode === "track") {
    const span = audioLengthMs(samples, rate) / count;
    bars = Array.from({ length: count }, (_, i) => ({
      height: lift(peakOver(samples, rate, i * span, (i + 1) * span)),
      played: (i + 0.5) / count <= time / Math.max(1, audioLengthMs(samples, rate)),
    }));
  } else {
    const windowMs = p.windowMs ?? 2400;
    bars = Array.from({ length: count }, (_, i) => {
      const at = time + ((i + 0.5) / count - 0.5) * windowMs;
      // Taper toward both ends, so the shape reads as centered on "now".
      const edge = 1 - Math.abs((i + 0.5) / count - 0.5) * 2;
      const taper = 0.35 + 0.65 * Math.sqrt(edge);
      return { height: lift(sampleAt(samples, rate, at) * taper * intro), played: true };
    });
  }

  const seconds = Math.round(audioLengthMs(samples, rate) / 100) / 10;
  return {
    timeMs: time,
    bars,
    playhead: mode === "track" ? clamp01(time / Math.max(1, audioLengthMs(samples, rate))) : null,
    color: resolveColor(p.color, "primary"),
    restColor: resolveColor(p.restColor, "border"),
    opacity: mode === "track" ? 1 : 0.4 + 0.6 * intro,
    description: `Audio waveform, ${seconds} seconds`,
  };
}
