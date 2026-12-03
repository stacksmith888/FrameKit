import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** A word as Whisper (and @remotion/captions) write it: words after the first start with a space. */
const transcriptWord = z
  .object({ text: z.string().min(1), startMs: z.number().min(0), endMs: z.number().min(0) })
  .refine((w) => w.endMs >= w.startMs, { message: "endMs must not be before startMs" });

/** Lowercase letters and digits only, so "deliberately," matches "deliberately". */
export const normalizeWord = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/** Shortest time a line may stay on screen, so it can be read on a phone. */
export const MIN_LINE_MS = 1500;

/** How long before its first word a line appears, and how long the last one stays after. */
const LEAD_MS = 150;
const TAIL_MS = 600;

export type Beat = {
  text: string;
  emphasis: string[];
  /** On screen from/to, in ms. */
  fromMs: number;
  toMs: number;
  /** First word starts / last word ends, in ms: the words land over this span. */
  speechMs: [number, number];
};

/** Each line's time on screen, from the transcript: until the next line starts. */
export function beatsOf(p: {
  lines: Array<{ text: string; emphasis: string[] }>;
  transcript: Array<{ startMs: number; endMs: number }>;
}): Beat[] {
  let i = 0;
  const spans = p.lines.map((l) => {
    const n = l.text.split(/\s+/).filter(Boolean).length;
    const first = p.transcript[i];
    const last = p.transcript[i + n - 1];
    i += n;
    return { line: l, start: first?.startMs ?? 0, end: last?.endMs ?? 0 };
  });
  return spans.map((s, k) => ({
    text: s.line.text,
    emphasis: s.line.emphasis,
    fromMs: Math.max(0, s.start - LEAD_MS),
    toMs: k + 1 < spans.length ? Math.max(0, spans[k + 1]!.start - LEAD_MS) : s.end + TAIL_MS,
    speechMs: [s.start, s.end],
  }));
}

export const kineticQuoteSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    /** Color of the emphasized words and the highlight. */
    accent: zColor().optional(),
    /** The quote in on-screen lines, in order. Together they must be the transcript's words. */
    lines: z
      .array(
        z.object({
          text: z.string().min(1).max(80),
          emphasis: z.array(z.string().min(1)).max(4),
        }),
      )
      .min(1)
      .max(20),
    /** Word timings, e.g. from Whisper word timestamps of the narration. */
    transcript: z.array(transcriptWord).min(1).max(400),
    /** The closing card: a short line from the quote, with phrases swept in the accent color. */
    closing: z.object({
      text: z.string().min(1).max(80),
      highlight: z.array(z.string().min(1)).max(4),
    }),
    author: z.string().min(1).max(60),
    /** Where the quote comes from, e.g. the book and year. */
    source: z.string().min(1).max(80),
    closingSeconds: z.number().min(1.5).max(8),
  })
  .superRefine((p, ctx) => {
    const lineWords = p.lines.flatMap((l) => l.text.split(/\s+/).filter(Boolean));
    const spoken = p.transcript.map((w) => w.text.trim());
    if (lineWords.length !== spoken.length) {
      ctx.addIssue({
        code: "custom",
        path: ["lines"],
        message: `the lines have ${lineWords.length} words, the transcript ${spoken.length}`,
      });
      return;
    }
    lineWords.forEach((w, i) => {
      if (normalizeWord(w) !== normalizeWord(spoken[i]!)) {
        ctx.addIssue({
          code: "custom",
          path: ["transcript", i, "text"],
          message: `word ${i + 1} is "${spoken[i]}" in the transcript but "${w}" in the lines`,
        });
      }
    });
    beatsOf(p).forEach((b, i) => {
      if (b.toMs - b.fromMs < MIN_LINE_MS) {
        ctx.addIssue({
          code: "custom",
          path: ["lines", i],
          message: `"${b.text}" is on screen for ${b.toMs - b.fromMs} ms; give it at least ${MIN_LINE_MS} ms`,
        });
      }
    });
  });

export type KineticQuoteProps = z.infer<typeof kineticQuoteSchema>;
