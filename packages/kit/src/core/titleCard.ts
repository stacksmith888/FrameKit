import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";
import type { RevealEffect } from "./text.js";

export type TitleCardProps = {
  /** Main title; revealed word by word. */
  title: string;
  /** Supporting line under the title. */
  subtitle?: string;
  /** Small uppercase label above the title. */
  eyebrow?: string;
  /** Text alignment. Default `"center"`. */
  align?: "center" | "left";
  /** Entrance effect for the title words. Default `"rise"`. */
  effect?: RevealEffect;
  /** Show a short accent rule under the title. Default `true`. */
  showRule?: boolean;
};

export type TitleCardState = {
  eyebrow: { opacity: number; y: number };
  /** Progress handed to the title's word reveal. */
  titleProgress: number;
  subtitle: { opacity: number; y: number };
  rule: { scale: number };
};

/** Pure state of a title card: eyebrow, title words, then subtitle and rule. */
export function titleCardState(progress: number, _p?: TitleCardProps): TitleCardState {
  const prog = clamp01(progress);
  const e = ease(segment(prog, 0, 0.3));
  const s = ease(segment(prog, 0.5, 0.9));
  return {
    eyebrow: { opacity: e, y: (1 - e) * 0.5 },
    titleProgress: segment(prog, 0.1, 0.7),
    subtitle: { opacity: s, y: (1 - s) * 0.6 },
    rule: { scale: ease(segment(prog, 0.55, 1), "easeInOutCubic") },
  };
}
