// Pure helpers behind the playground's transcript and audio editors. Everything runs in the
// visitor's browser: audio files are decoded locally and never uploaded.
import { z } from "zod";

export type TimedWord = { word: string; startMs: number; endMs: number };

/** The transcript as plain text, words separated by spaces. */
export function transcriptToText(words: readonly TimedWord[]): string {
  return words.map((w) => w.word).join(" ");
}

/**
 * Times plain text at a speaking rate: each word gets a share of time by its length, with a
 * pause after commas and a longer one after sentence ends. For trying captions without a
 * speech-to-text run.
 */
export function retimeText(text: string, wordsPerMinute = 160, startMs = 200): TimedWord[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const perWord = 60000 / Math.max(40, Math.min(400, wordsPerMinute));
  const avgLength = words.reduce((n, w) => n + w.length, 0) / Math.max(1, words.length);
  let t = startMs;
  return words.map((word) => {
    // Longer words take longer, within 0.5× to 1.8× of the average.
    const share = Math.min(1.8, Math.max(0.5, word.length / Math.max(1, avgLength)));
    const duration = Math.round(perWord * share);
    const w = { word, startMs: Math.round(t), endMs: Math.round(t + duration) };
    t += duration;
    if (/[.!?]["”’)]*$/.test(word)) t += perWord * 1.2;
    else if (/[,;:]["”’)]*$/.test(word)) t += perWord * 0.4;
    return w;
  });
}

const jsonWord = z.union([
  z.object({ word: z.string(), startMs: z.number(), endMs: z.number() }),
  // Whisper / @remotion/captions shape; the leading space is trimmed.
  z.object({ text: z.string(), startMs: z.number(), endMs: z.number() }),
]);

/**
 * Parses pasted JSON: an array of `{ word, startMs, endMs }` or Whisper-style
 * `{ text, startMs, endMs }`, or an object with such an array under `words`, `captions` or
 * `transcript`. Returns an error message instead when it is not one of those.
 */
export function parseTranscriptJson(text: string): TimedWord[] | string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return "Not valid JSON.";
  }
  if (data && !Array.isArray(data) && typeof data === "object") {
    const o = data as Record<string, unknown>;
    data = o.words ?? o.captions ?? o.transcript;
  }
  const parsed = z.array(jsonWord).safeParse(data);
  if (!parsed.success) {
    return "Expected an array of { word, startMs, endMs } (or Whisper's { text, startMs, endMs }).";
  }
  const words = parsed.data
    .map((w) => ({
      word: ("word" in w ? w.word : w.text).trim(),
      startMs: w.startMs,
      endMs: w.endMs,
    }))
    .filter((w) => w.word.length > 0);
  if (!words.length) return "No words found.";
  return words;
}

/**
 * Loudness per time slice of decoded audio: the peak of all channels in each slice of
 * 1 / `perSecond` s, normalized so the loudest slice is 1, rounded to 3 decimals.
 */
export function loudnessFromChannels(
  channels: readonly Float32Array[],
  sampleRate: number,
  perSecond = 30,
): number[] {
  const length = channels[0]?.length ?? 0;
  const slice = sampleRate / perSecond;
  const count = Math.max(2, Math.ceil(length / slice));
  const out = new Array<number>(count).fill(0);
  for (const data of channels) {
    for (let i = 0; i < count; i++) {
      const from = Math.floor(i * slice);
      const to = Math.min(length, Math.floor((i + 1) * slice));
      let peak = 0;
      for (let k = from; k < to; k++) {
        const v = Math.abs(data[k] ?? 0);
        if (v > peak) peak = v;
      }
      if (peak > out[i]!) out[i] = peak;
    }
  }
  const max = Math.max(...out);
  return out.map((v) => (max > 0 ? Math.round((v / max) * 1000) / 1000 : 0));
}

/** "12.3 s" for a length in ms. */
export function formatSeconds(ms: number): string {
  return `${Math.round(ms / 100) / 10} s`;
}
