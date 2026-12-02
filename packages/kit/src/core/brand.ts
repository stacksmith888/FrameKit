import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";

// ---------- LogoReveal ----------

export type LogoRevealProps = {
  /** Logo image URL. Alternatively pass the mark as children. */
  logo?: string;
  /** Wordmark text revealed letter by letter next to / under the mark. */
  name?: string;
  /** Line under the wordmark, e.g. a call to action or URL. */
  tagline?: string;
  /** Mark above the name (`"stacked"`) or beside it (`"inline"`). Default `"stacked"`. */
  layout?: "stacked" | "inline";
  /** Draw an expanding accent ring behind the mark. Default `true`. */
  burst?: boolean;
};

export type LogoRevealState = {
  mark: { opacity: number; scale: number; rotate: number };
  burst: { opacity: number; scale: number };
  /** Progress handed to the wordmark's letter reveal. */
  nameProgress: number;
  tagline: { opacity: number; y: number };
};

/** Pure state of a logo reveal: mark pops in, ring bursts, name letters, then tagline. */
export function logoRevealState(progress: number, _p?: LogoRevealProps): LogoRevealState {
  const prog = clamp01(progress);
  const m = segment(prog, 0, 0.4);
  const b = segment(prog, 0.12, 0.6);
  const tg = ease(segment(prog, 0.65, 1));
  return {
    mark: {
      opacity: ease(clamp01(m * 2.5)),
      scale: 0.4 + 0.6 * ease(m, "easeOutBack"),
      rotate: (ease(m) - 1) * 12,
    },
    burst: { opacity: b > 0 && b < 1 ? 0.5 * (1 - b) : 0, scale: 0.7 + 1.1 * ease(b) },
    nameProgress: segment(prog, 0.3, 0.78),
    tagline: { opacity: tg, y: (1 - tg) * 0.6 },
  };
}

// ---------- LowerThird ----------

export type LowerThirdProps = {
  /** Person's name. */
  name: string;
  /** Role / title line. */
  role?: string;
  /** Side of the screen the bar is anchored to. Default `"left"`. */
  align?: "left" | "right";
  /** Slide out again at the end of the animation. Default `false`. */
  exit?: boolean;
};

export type LowerThirdState = {
  /** Accent bar height 0..1. */
  bar: number;
  /** Panel reveal 0..1 (clip from the anchored side). */
  panel: number;
  name: { opacity: number; x: number };
  role: { opacity: number; x: number };
};

/** Pure state of a lower third: accent bar, panel wipe, name and role; optional exit. */
export function lowerThirdState(
  progress: number,
  p: Pick<LowerThirdProps, "exit"> = {},
): LowerThirdState {
  const prog = clamp01(progress);
  // With an exit, the entrance takes the first half and the exit the last 20%.
  const k = p.exit ? 0.55 : 1;
  const out = p.exit ? ease(segment(prog, 0.8, 1), "easeInCubic") : 0;
  const bar = ease(segment(prog, 0, 0.18 * k));
  const panel = ease(segment(prog, 0.1 * k, 0.5 * k), "easeOutQuart");
  const n = ease(segment(prog, 0.25 * k, 0.6 * k));
  const r = ease(segment(prog, 0.4 * k, 0.8 * k));
  return {
    bar: bar * (1 - out),
    panel: panel * (1 - out),
    name: { opacity: n * (1 - out), x: (n - 1) * 0.75 },
    role: { opacity: r * (1 - out), x: (r - 1) * 0.75 },
  };
}
