import { ease, type EasingName } from "./easing.js";
import { clamp01, segment } from "./math.js";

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
