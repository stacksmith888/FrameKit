import { z } from "zod";
import { defineProps, zColorValue } from "./shared.js";

/** A sample transcript with word timings, like Whisper's word timestamps. */
export const SAMPLE_TRANSCRIPT = [
  { word: "We", startMs: 120, endMs: 260 },
  { word: "rebuilt", startMs: 260, endMs: 620 },
  { word: "the", startMs: 620, endMs: 720 },
  { word: "editor", startMs: 720, endMs: 1120 },
  { word: "from", startMs: 1120, endMs: 1300 },
  { word: "scratch,", startMs: 1300, endMs: 1800 },
  { word: "so", startMs: 2100, endMs: 2240 },
  { word: "every", startMs: 2240, endMs: 2500 },
  { word: "change", startMs: 2500, endMs: 2860 },
  { word: "you", startMs: 2860, endMs: 2980 },
  { word: "make", startMs: 2980, endMs: 3240 },
  { word: "shows", startMs: 3240, endMs: 3560 },
  { word: "up", startMs: 3560, endMs: 3720 },
  { word: "instantly", startMs: 3720, endMs: 4300 },
  { word: "for", startMs: 4300, endMs: 4440 },
  { word: "the", startMs: 4440, endMs: 4540 },
  { word: "whole", startMs: 4540, endMs: 4820 },
  { word: "team.", startMs: 4820, endMs: 5300 },
];

export const captionWordSchema = z
  .object({
    word: z.string().min(1),
    startMs: z.number().min(0),
    endMs: z.number().min(0),
  })
  .refine((w) => w.endMs >= w.startMs, { message: "endMs must not be before startMs" });

export const captionsSchema = z.object({
  words: z.array(captionWordSchema).min(1).max(2000),
  maxCharsPerLine: z.number().int().min(8).max(80).default(28),
  maxLines: z.number().int().min(1).max(4).default(2),
  pageBreakMs: z.number().min(0).max(10000).default(1200),
  holdMs: z.number().min(0).max(5000).default(700),
  mode: z.enum(["word", "char"]).default("word"),
  activeStyle: z.enum(["pill", "color", "scale"]).default("pill"),
  upcoming: z.enum(["show", "dim", "hide"]).default("dim"),
  activeColor: zColorValue().default("primary"),
  uppercase: z.boolean().default(false),
  boxed: z.boolean().default(false),
  align: z.enum(["center", "start"]).default("center"),
  lengthMs: z.number().min(0).optional(),
  ariaLabel: z.string().optional(),
});

export const captionsProps = defineProps({
  component: "Captions",
  schema: captionsSchema,
  defaults: {
    words: SAMPLE_TRANSCRIPT,
  },
  timing: { duration: 6, delay: 0 },
  meta: {
    words: {
      label: "Transcript",
      group: "Data",
      control: "transcript",
      help: "Timed words, e.g. from Whisper word timestamps",
    },
    "words[].word": { label: "Word" },
    "words[].startMs": { label: "Start (ms)", range: [0, 60000], step: 10 },
    "words[].endMs": { label: "End (ms)", range: [0, 60000], step: 10 },
    maxCharsPerLine: { label: "Characters per line", group: "Style" },
    maxLines: { label: "Lines", group: "Style" },
    pageBreakMs: { label: "Page break on silence (ms)", group: "Data", step: 50 },
    holdMs: { label: "Hold after last word (ms)", group: "Data", step: 50 },
    mode: { label: "Reveal", group: "Style", help: "char: each word types itself out" },
    activeStyle: { label: "Active word", group: "Style" },
    upcoming: { label: "Words not spoken yet", group: "Style" },
    activeColor: { label: "Active color", group: "Style" },
    uppercase: { label: "Capitals", group: "Style" },
    boxed: { label: "Box", group: "Style", help: "For captions over busy video" },
    align: { label: "Align", group: "Style" },
    lengthMs: {
      label: "Clip length (ms)",
      group: "Timing",
      help: "Empty: last word + hold",
      range: [0, 60000],
      step: 100,
    },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: the transcript" },
  },
});
