import { entrance, type EnterEffect, type EnterStyleState } from "./enter.js";
import { clamp01, segment } from "./math.js";
import { createRandom } from "./random.js";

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
