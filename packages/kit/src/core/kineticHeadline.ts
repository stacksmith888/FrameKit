import { resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { clamp01, segment, stagger } from "./math.js";

export type KineticHeadlineProps = {
  /** The headline. A line break (`\n`) forces a new line. */
  text: string;
  /** Words to emphasize (case and punctuation ignored): colored, with an underline that draws in. */
  emphasis?: string[];
  /**
   * How words arrive: `"slam"` (scale down from large, landing hard), `"mask"` (rise from behind
   * their line) or `"slide"` (slide in from the side, lines alternating). Default `"slam"`.
   */
  effect?: "slam" | "mask" | "slide";
  /** Color of emphasized words. Default `"primary"`. */
  emphasisColor?: ColorValue;
  /** Words leave at the end (the last 18 %), so it can cut to the next scene. Default `false`. */
  exit?: boolean;
  /** How much words overlap, 0 (one after another) to 1 (all at once). Default `0.55`. */
  overlap?: number;
  /** Easing of each word. Default `"easeOutCubic"` (`"easeOutBack"` for `"slam"`). */
  easing?: EasingName;
};

export type KineticWord = {
  text: string;
  line: number;
  opacity: number;
  /** Offsets in em; `y` is a percentage of the line height with `"mask"`. */
  x: number;
  y: number;
  scale: number;
  emphasized: boolean;
  /** 0..1 draw of the emphasis underline. */
  underline: number;
};

export type KineticHeadlineState = {
  lines: KineticWord[][];
  effect: "slam" | "mask" | "slide";
  emphasisColor: string;
  description: string;
};

const bare = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** Pure state of a kinetic headline: words land one by one, emphasized words light up. */
export function kineticHeadlineState(
  progress: number,
  p: KineticHeadlineProps,
): KineticHeadlineState {
  const prog = clamp01(progress);
  const effect = p.effect ?? "slam";
  const emphasis = new Set((p.emphasis ?? []).map(bare).filter(Boolean));
  const textLines = (p.text ?? "")
    .split("\n")
    .map((l) => l.trim().split(/\s+/).filter(Boolean))
    .filter((l) => l.length);
  const count = textLines.reduce((n, l) => n + l.length, 0);
  const inEnd = p.exit ? 0.62 : 0.8;
  const enter = segment(prog, 0, inEnd);
  const leave = p.exit ? ease(segment(prog, 0.82, 1), "easeInCubic") : 0;
  const easing = p.easing ?? (effect === "slam" ? "easeOutBack" : "easeOutCubic");
  const overlap = p.overlap ?? 0.55;
  let index = 0;

  const lines = textLines.map((words, line) =>
    words.map((text) => {
      const i = index++;
      const raw = stagger(enter, i, count, overlap);
      const t = ease(raw, easing);
      const out = leave;
      const emphasized = emphasis.has(bare(text));
      const underline = emphasized
        ? ease(segment(prog, Math.min(0.95, inEnd * ((i + 1) / count)), Math.min(1, inEnd + 0.15)))
        : 0;
      let x = 0;
      let y = 0;
      let scale = 1;
      if (effect === "slam") scale = 1 + (1 - t) * 0.9;
      if (effect === "mask") y = (1 - t) * 110;
      if (effect === "slide") x = (1 - t) * (line % 2 === 0 ? -1.4 : 1.4);
      return {
        text,
        line,
        // Slam fades in fast so the landing reads as an impact.
        opacity:
          clamp01(effect === "slam" ? raw * 3 : effect === "mask" ? 1 : raw * 1.5) * (1 - out),
        x,
        y: y + (effect === "mask" ? out * -110 : out * -0.4),
        scale,
        emphasized,
        underline: underline * (1 - out),
      };
    }),
  );

  return {
    lines,
    effect,
    emphasisColor: resolveColor(p.emphasisColor, "primary"),
    description: textLines.map((l) => l.join(" ")).join(" "),
  };
}
