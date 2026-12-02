import { ease, type EasingName } from "./easing.js";
import { clamp01 } from "./math.js";

export type WipeTransitionOptions = {
  /** Direction the wipe travels. Default `"right"` (reveals left to right). */
  direction?: "left" | "right" | "up" | "down";
  /** Straight edge or an expanding circle. Default `"linear"`. */
  shape?: "linear" | "circle";
  /** Draw an accent line along the moving edge (linear only). Default `true`. */
  edge?: boolean;
  /** Easing of the wipe. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

export type WipeState = {
  /** CSS clip-path for the incoming layer. */
  clipPath: string;
  /** Edge position along the wipe axis in percent, and its opacity. */
  edge: { axis: "x" | "y"; position: number; opacity: number };
  t: number;
};

/** Pure state of a wipe from one layer to the next. */
export function wipeState(progress: number, p: WipeTransitionOptions = {}): WipeState {
  const t = ease(clamp01(progress), p.easing ?? "easeInOutCubic");
  const hidden = `${((1 - t) * 100).toFixed(3)}%`;
  const dir = p.direction ?? "right";
  const showEdge = (p.edge ?? true) && (p.shape ?? "linear") === "linear" && t > 0 && t < 1;
  if ((p.shape ?? "linear") === "circle") {
    return {
      clipPath: `circle(${(t * 72).toFixed(3)}% at 50% 50%)`,
      edge: { axis: "x", position: 0, opacity: 0 },
      t,
    };
  }
  const clipPath = {
    right: `inset(0 ${hidden} 0 0)`,
    left: `inset(0 0 0 ${hidden})`,
    down: `inset(0 0 ${hidden} 0)`,
    up: `inset(${hidden} 0 0 0)`,
  }[dir];
  const position = dir === "right" || dir === "down" ? t * 100 : (1 - t) * 100;
  return {
    clipPath,
    edge: {
      axis: dir === "left" || dir === "right" ? "x" : "y",
      position,
      opacity: showEdge ? 1 : 0,
    },
    t,
  };
}
