import { ease, type EasingName } from "./easing.js";
import { stagger } from "./math.js";

/** How a text unit enters: fade in, rise up while fading, or sharpen from a blur. */
export type RevealEffect = "fade" | "rise" | "blur";

/** Visual state of one revealing unit (word or letter). Offsets are in em. */
export type RevealUnit = { text: string; opacity: number; y: number; blur: number };

/** Splits text into words on whitespace. */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

/** Opacity / offset / blur of a unit at local progress `t` (already eased). */
export function revealUnit(text: string, t: number, effect: RevealEffect): RevealUnit {
  return {
    text,
    opacity: t,
    y: effect === "rise" ? (1 - t) * 0.6 : 0,
    blur: effect === "blur" ? (1 - t) * 0.35 : 0,
  };
}

export type WordRevealProps = {
  /** The text to reveal. */
  text: string;
  /** Reveal word by word or letter by letter. Default `"word"`. */
  by?: "word" | "letter";
  /** Entrance effect for each unit. Default `"rise"`. */
  effect?: RevealEffect;
  /** How much consecutive units overlap, 0 (one after another) to 1 (all at once). Default `0.85`. */
  overlap?: number;
  /** Easing for each unit. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

/** Words, each split into units (one unit per word, or one per letter). */
export type WordRevealState = { words: RevealUnit[][] };

/** Pure state of a word/letter reveal. */
export function wordRevealState(progress: number, p: WordRevealProps): WordRevealState {
  const words = splitWords(p.text);
  const units = p.by === "letter" ? words.map((w) => Array.from(w)) : words.map((w) => [w]);
  const count = units.reduce((n, w) => n + w.length, 0);
  const effect = p.effect ?? "rise";
  let index = 0;
  return {
    words: units.map((word) =>
      word.map((text) => {
        const t = ease(
          stagger(progress, index++, count, p.overlap ?? 0.85),
          p.easing ?? "easeOutCubic",
        );
        return revealUnit(text, t, effect);
      }),
    ),
  };
}
