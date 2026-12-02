import { ease, type EasingName } from "./easing.js";
import { clamp01, segment } from "./math.js";
import { random } from "./random.js";

export type TypewriterProps = {
  /** The text to type. Line breaks are kept. */
  text: string;
  /** Show a caret after the typed text. Default `true`. */
  cursor?: boolean;
  /** Fade the caret out once typing is done. Default `false`. */
  hideCursorAtEnd?: boolean;
  /**
   * Vary the time between keystrokes (seeded, so every render is identical) and pause
   * briefly after punctuation. Default `true`.
   */
  humanize?: boolean;
  /** Seed for the keystroke rhythm. Change it for a different, still repeatable, rhythm. Default `1`. */
  seed?: number | string;
  /** Easing of overall typing progress. Default `"linear"`. */
  easing?: EasingName;
};

export type TypewriterState = {
  typed: string;
  rest: string;
  cursorOpacity: number;
  done: boolean;
};

const PAUSE_AFTER = /[.,!?;:\n]/;

/**
 * Progress at which each character appears: evenly spaced, or with a seeded human rhythm.
 * The last character always appears at exactly 1.
 */
export function keystrokeTimes(
  chars: string[],
  humanize: boolean,
  seed: number | string,
): number[] {
  const weights = chars.map((c, i) => {
    if (!humanize) return 1;
    const prev = chars[i - 1] ?? "";
    return (
      0.55 +
      0.9 * random(`${seed}:${i}`) +
      (PAUSE_AFTER.test(prev) ? 2.2 : 0) +
      (c === " " ? 0.3 : 0)
    );
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return weights.map((w) => (acc += w) / total);
}

/** Pure state of a typewriter. */
export function typewriterState(progress: number, p: TypewriterProps): TypewriterState {
  const prog = clamp01(progress);
  const chars = Array.from(p.text);
  const times = keystrokeTimes(chars, p.humanize ?? true, p.seed ?? 1);
  const t = ease(prog, p.easing ?? "linear");
  let count = 0;
  while (count < times.length && times[count]! <= t + 1e-9) count++;
  if (prog <= 0) count = 0;
  const showCursor = p.cursor ?? true;
  return {
    typed: chars.slice(0, count).join(""),
    rest: chars.slice(count).join(""),
    cursorOpacity: !showCursor ? 0 : p.hideCursorAtEnd ? 1 - segment(prog, 0.97, 1) : 1,
    done: count === chars.length,
  };
}
