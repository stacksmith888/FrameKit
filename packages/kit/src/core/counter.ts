import { ease, type EasingName } from "./easing.js";

/** Props shared by every AnimatedCounter (web, video and view). */
export type CounterProps = {
  /** Value shown at the start of the animation (progress 0). */
  from: number;
  /** Value shown at the end of the animation (progress 1). Screen readers always get this. */
  to: number;
  /** Custom formatter for the displayed number. Overrides `decimals`, `prefix`, `suffix` and `locale`. */
  format?: (n: number) => string;
  /** Number of decimal places in the default formatter. Default `0`. */
  decimals?: number;
  /** Text placed before the number, e.g. `"$"`. */
  prefix?: string;
  /** Text placed after the number, e.g. `"%"` or `"+"`. */
  suffix?: string;
  /** Locale for digit grouping in the default formatter. Default `"en-US"` (fixed, so web and video match). */
  locale?: string;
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
export function formatCounterValue(
  n: number,
  { decimals = 0, prefix = "", suffix = "", locale = "en-US" }: Partial<CounterProps> = {},
): string {
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
  return `${prefix}${formatted}${suffix}`;
}

/** Pure counter state for a progress value (clamped to 0..1). */
export function counterState(progress: number, p: CounterProps): CounterState {
  const t = ease(progress, p.easing ?? "easeOutCubic");
  const value = p.from + (p.to - p.from) * t;
  const fmt = p.format ?? ((n: number) => formatCounterValue(n, p));
  return { value, text: fmt(value), fromText: fmt(p.from), finalText: fmt(p.to) };
}
