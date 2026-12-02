import { ease, type EasingName } from "./easing.js";
import { clamp01 } from "./math.js";

/** How an element enters. Slides move toward their resting place from the named side. */
export type EnterEffect =
  "fade" | "rise" | "drop" | "slide-left" | "slide-right" | "zoom" | "blur" | "pop";

/** Visual state of an entering element. Offsets are in em. */
export type EnterStyleState = {
  opacity: number;
  x: number;
  y: number;
  scale: number;
  blur: number;
};

/**
 * Entrance state at local progress `t` (raw 0..1; eased here).
 * `distance` is the travel in em for slide effects.
 */
export function entrance(
  t: number,
  effect: EnterEffect = "rise",
  { distance = 1.25, easing = "easeOutCubic" }: { distance?: number; easing?: EasingName } = {},
): EnterStyleState {
  const raw = clamp01(t);
  const e = ease(raw, effect === "pop" ? "easeOutBack" : easing);
  const rest = 1 - e;
  // Fades follow the full curve; moving effects are fully opaque by the halfway point.
  const opacity = effect === "fade" || effect === "blur" ? e : ease(clamp01(raw * 2));
  const s: EnterStyleState = { opacity, x: 0, y: 0, scale: 1, blur: 0 };
  switch (effect) {
    case "rise":
      s.y = rest * distance;
      break;
    case "drop":
      s.y = (e - 1) * distance; // written so the resting value is 0, not -0
      break;
    case "slide-left":
      // Comes in from the right, moving left.
      s.x = rest * distance;
      break;
    case "slide-right":
      s.x = (e - 1) * distance;
      break;
    case "zoom":
      s.scale = 0.85 + 0.15 * e;
      break;
    case "pop":
      s.scale = 0.5 + 0.5 * e;
      break;
    case "blur":
      s.blur = rest * 0.5;
      break;
    case "fade":
      break;
  }
  return s;
}

/** CSS for an entrance state (opacity, transform, filter). */
export function entranceStyle(s: EnterStyleState): {
  opacity: number;
  transform?: string;
  filter?: string;
} {
  const parts: string[] = [];
  if (s.x || s.y) parts.push(`translate(${s.x}em, ${s.y}em)`);
  if (s.scale !== 1) parts.push(`scale(${s.scale})`);
  return {
    opacity: s.opacity,
    ...(parts.length ? { transform: parts.join(" ") } : {}),
    ...(s.blur ? { filter: `blur(${s.blur}em)` } : {}),
  };
}

export type EnterProps = {
  /** Entrance effect. Default `"rise"`. */
  effect?: EnterEffect;
  /** Travel distance for slides, in em. Default `1.25`. */
  distance?: number;
  /** Easing. Default `"easeOutCubic"` (`"pop"` always uses a slight overshoot). */
  easing?: EasingName;
};

/** Pure state of the Enter wrapper. */
export function enterState(progress: number, p: EnterProps = {}): EnterStyleState {
  return entrance(progress, p.effect ?? "rise", p);
}
