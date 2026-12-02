import { ease, type EasingName } from "./easing.js";
import { entrance, type EnterEffect, type EnterStyleState } from "./enter.js";
import { clamp01, segment, stagger } from "./math.js";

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
