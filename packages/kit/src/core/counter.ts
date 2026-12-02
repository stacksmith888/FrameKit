import { ease, type EasingName } from "./easing.js";
import { formatNumber, numberFormatter, type NumberFormatProps } from "./format.js";

/** Props shared by every AnimatedCounter (web, video and view). */
export type CounterProps = NumberFormatProps & {
  /** Value shown at the start of the animation (progress 0). */
  from: number;
  /** Value shown at the end of the animation (progress 1). Screen readers always get this. */
  to: number;
  /** Easing curve name. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type CounterState = {
  /** The current numeric value. */
  value: number;
  /** The current value, formatted. */
  text: string;
  /** The `from` value, formatted (used to reserve width). */
  fromText: string;
  /** The final `to` value, formatted (exposed to screen readers). */
  finalText: string;
};

/** Formats a counter value with the default number formatter. */
export const formatCounterValue = formatNumber;

/** Pure counter state for a progress value (clamped to 0..1). */
export function counterState(progress: number, p: CounterProps): CounterState {
  const t = ease(progress, p.easing ?? "easeOutCubic");
  const value = p.from + (p.to - p.from) * t;
  const fmt = numberFormatter(p);
  return { value, text: fmt(value), fromText: fmt(p.from), finalText: fmt(p.to) };
}
