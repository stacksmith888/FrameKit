import { ease, type EasingName } from "./easing.js";
import { entrance, type EnterEffect, type EnterStyleState } from "./enter.js";
import { clamp01, segment, stagger } from "./math.js";
import { createRandom } from "./random.js";

// ---------- StaggerList ----------

export type StaggerListOptions = {
  /** Entrance of each item. Default `"rise"`. */
  effect?: EnterEffect;
  /** How much consecutive items overlap in time, 0..1. Default `0.6`. */
  overlap?: number;
  /** Bullet before each item. Default `"none"`. */
  marker?: "none" | "dot" | "check" | "number";
  /** Easing of each item. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type StaggerItemState = EnterStyleState & { marker: number };

/** Pure state of a staggered list with `count` items. */
export function staggerListState(
  progress: number,
  count: number,
  p: StaggerListOptions = {},
): StaggerItemState[] {
  return Array.from({ length: count }, (_, i) => {
    const local = stagger(clamp01(progress), i, count, p.overlap ?? 0.6);
    return {
      ...entrance(local, p.effect ?? "rise", { easing: p.easing }),
      marker: ease(segment(local, 0.2, 0.7), "easeOutBack"),
    };
  });
}

// ---------- GridReveal ----------

export type GridPattern = "rows" | "columns" | "diagonal" | "center" | "random";

export type GridRevealOptions = {
  /** Number of columns. Default `3`. */
  columns?: number;
  /** Order in which cells appear. Default `"diagonal"`. */
  pattern?: GridPattern;
  /** Entrance of each cell. Default `"zoom"`. */
  effect?: EnterEffect;
  /** Share of the animation over which cell start times are spread, 0..1. Default `0.6`. */
  spread?: number;
  /** Seed for the `"random"` pattern. Default `1`. */
  seed?: number | string;
};

/** Start order of each cell, normalized to 0..1 (ties start together). */
export function gridOrder(
  count: number,
  columns: number,
  pattern: GridPattern,
  seed: number | string = 1,
): number[] {
  const cols = Math.max(1, columns);
  const rows = Math.ceil(count / cols);
  const keys = Array.from({ length: count }, (_, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    switch (pattern) {
      case "rows":
        return i;
      case "columns":
        return c * rows + r;
      case "diagonal":
        return r + c;
      case "center":
        return Math.hypot(r - (rows - 1) / 2, c - (cols - 1) / 2);
      case "random":
        return 0;
    }
  });
  if (pattern === "random") {
    const rnd = createRandom(seed);
    const order = keys.map((_, i) => ({ i, k: rnd() })).sort((a, b) => a.k - b.k);
    order.forEach((o, rank) => (keys[o.i] = rank));
  }
  const max = Math.max(...keys, 0);
  return keys.map((k) => (max === 0 ? 0 : k / max));
}

/** Pure state of a grid reveal with `count` cells. */
export function gridRevealState(
  progress: number,
  count: number,
  p: GridRevealOptions = {},
): EnterStyleState[] {
  const spread = clamp01(p.spread ?? 0.6);
  const order = gridOrder(count, p.columns ?? 3, p.pattern ?? "diagonal", p.seed ?? 1);
  return order.map((o) => {
    const start = o * spread;
    return entrance(segment(clamp01(progress), start, start + (1 - spread)), p.effect ?? "zoom");
  });
}

// ---------- WipeTransition ----------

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

// ---------- SplitCompare ----------

export type SplitCompareOptions = {
  /**
   * Divider positions the animation passes through (0 = left edge, 1 = right edge), evenly
   * spaced in time. Default `[1, 0.15, 0.5]`: all "before", sweep to "after", settle in the middle.
   */
  positions?: number[];
  /** Easing between positions. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

export type SplitCompareState = {
  /** Divider position, 0..1 from the left. Left of it shows "before". */
  position: number;
  beforeLabel: number;
  afterLabel: number;
  handle: number;
};

/** Pure state of a before/after split with a moving divider. */
export function splitCompareState(
  progress: number,
  p: SplitCompareOptions = {},
): SplitCompareState {
  const prog = clamp01(progress);
  const keys = p.positions?.length ? p.positions.map(clamp01) : [1, 0.15, 0.5];
  let position = keys[0]!;
  if (keys.length > 1) {
    const span = 1 / (keys.length - 1);
    const i = Math.min(keys.length - 2, Math.floor(prog / span));
    const local = ease((prog - i * span) / span, p.easing ?? "easeInOutCubic");
    position = keys[i]! + (keys[i + 1]! - keys[i]!) * local;
  }
  return {
    position,
    beforeLabel: clamp01(position * 5),
    afterLabel: clamp01((1 - position) * 5),
    handle: ease(segment(prog, 0, 0.1)),
  };
}
