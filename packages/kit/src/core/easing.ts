import { clamp01 } from "./math.js";

/** An easing function maps linear progress 0..1 to eased progress (usually 0..1). */
export type Easing = (t: number) => number;

export const linear: Easing = (t) => t;

export const easeInQuad: Easing = (t) => t * t;
export const easeOutQuad: Easing = (t) => 1 - (1 - t) * (1 - t);
export const easeInOutQuad: Easing = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export const easeInCubic: Easing = (t) => t * t * t;
export const easeOutCubic: Easing = (t) => 1 - (1 - t) ** 3;
export const easeInOutCubic: Easing = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const easeOutQuart: Easing = (t) => 1 - (1 - t) ** 4;
export const easeInOutQuart: Easing = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export const easeOutExpo: Easing = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
export const easeInOutSine: Easing = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Overshoots slightly past 1 before settling. */
export const easeOutBack: Easing = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};

/** A critically-damped-ish spring curve with a soft overshoot; deterministic, no physics state. */
export const easeOutSpring: Easing = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6 * t) * Math.cos(7 * t);
};

export const easings = {
  linear,
  easeInQuad,
  easeOutQuad,
  easeInOutQuad,
  easeInCubic,
  easeOutCubic,
  easeInOutCubic,
  easeOutQuart,
  easeInOutQuart,
  easeOutExpo,
  easeInOutSine,
  easeOutBack,
  easeOutSpring,
} as const satisfies Record<string, Easing>;

/** Name of a built-in easing, usable as a serializable prop (e.g. in Remotion input props). */
export type EasingName = keyof typeof easings;

/** Resolves an easing name or function; clamps the input to 0..1 first. */
export function ease(t: number, easing: Easing | EasingName = "easeOutCubic"): number {
  const fn = typeof easing === "function" ? easing : easings[easing];
  return fn(clamp01(t));
}
