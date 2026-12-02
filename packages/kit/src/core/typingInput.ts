import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";
import { keystrokeTimes } from "./typewriter.js";

export type TypingInputProps = {
  /** Text typed into the field. */
  text: string;
  /** Placeholder shown before typing starts. */
  placeholder?: string;
  /** Label above the field. */
  label?: string;
  /** Text of a submit button that gets pressed once typing ends. Omit for no button. */
  buttonLabel?: string;
  /** Leading icon in the field. Default `"none"`. */
  icon?: "none" | "search" | "mail" | "sparkle";
  /** Natural, seeded keystroke rhythm. Default `true`. */
  humanize?: boolean;
  /** Seed for the keystroke rhythm. Default `1`. */
  seed?: number | string;
};

export type TypingInputState = {
  field: { opacity: number; y: number };
  /** Focus ring strength 0..1. */
  focus: number;
  typed: string;
  rest: string;
  showPlaceholder: boolean;
  caretOpacity: number;
  /** Button scale (dips while pressed) and press highlight 0..1. */
  button: { scale: number; pressed: number };
};

/** Pure state of a typing input: field appears, focuses, text is typed, button is pressed. */
export function typingInputState(progress: number, p: TypingInputProps): TypingInputState {
  const prog = clamp01(progress);
  const f = ease(segment(prog, 0, 0.15));
  const hasButton = !!p.buttonLabel;
  const typeT = segment(prog, 0.18, hasButton ? 0.82 : 0.95);
  const chars = Array.from(p.text);
  const times = keystrokeTimes(chars, p.humanize ?? true, p.seed ?? 1);
  let count = 0;
  if (typeT > 0) while (count < times.length && times[count]! <= typeT + 1e-9) count++;
  const press = segment(prog, 0.86, 0.96);
  const dip = press < 0.5 ? press * 2 : (1 - press) * 2;
  return {
    field: { opacity: f, y: (1 - f) * 0.75 },
    focus: ease(segment(prog, 0.1, 0.2)),
    typed: chars.slice(0, count).join(""),
    rest: chars.slice(count).join(""),
    showPlaceholder: count === 0,
    caretOpacity: prog >= 0.1 && (!hasButton || prog < 0.86) ? 1 : 0,
    button: { scale: 1 - 0.06 * dip, pressed: hasButton ? segment(prog, 0.86, 0.9) : 0 },
  };
}
