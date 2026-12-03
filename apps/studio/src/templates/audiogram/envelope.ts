// Template-only helper: a loudness envelope shaped by a transcript's word timings, so the sample
// waveform moves with the captions when no audio file is given. Pure and deterministic.
import type { CaptionWord } from "@framekit/kit/core";

export function envelopeFromTranscript(
  words: CaptionWord[],
  samplesPerSecond = 30,
  tailMs = 800,
): number[] {
  const end = words.reduce((m, w) => Math.max(m, w.endMs), 0) + tailMs;
  const out = new Array<number>(Math.max(2, Math.ceil((end / 1000) * samplesPerSecond))).fill(0);
  words.forEach((w, k) => {
    // One bump per syllable-ish chunk of the word (about 3 letters), louder on longer words.
    const syllables = Math.max(1, Math.round(w.word.replace(/[^\p{L}]/gu, "").length / 3));
    const from = (w.startMs / 1000) * samplesPerSecond;
    const to = (w.endMs / 1000) * samplesPerSecond;
    const span = Math.max(1, to - from);
    const peak = 0.55 + 0.45 * (((k * 37) % 10) / 10);
    for (let i = Math.floor(from); i < Math.ceil(to) && i < out.length; i++) {
      const t = (i - from) / span;
      const bump = Math.abs(Math.sin(Math.PI * t * syllables));
      out[i] = Math.max(out[i]!, Math.round(peak * (0.35 + 0.65 * bump) * 1000) / 1000);
    }
  });
  return out;
}
