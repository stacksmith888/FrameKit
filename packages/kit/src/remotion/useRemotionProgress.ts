import { useCallback } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { frameProgress, secondsToFrames } from "../core/timing.js";

/** Timing props every Remotion component accepts. */
export type RemotionTimingProps = {
  /**
   * Animation length in frames. Default: the rest of the composition (or enclosing
   * `<Sequence>`) after `delayInFrames`, so the last frame shows the final state.
   * Use `useSeconds()` to convert from seconds.
   */
  durationInFrames?: number;
  /** Frames to wait before the animation starts. Default `0`. */
  delayInFrames?: number;
};

/** Progress (unclamped) of a component inside a Remotion composition, from the current frame. */
export function useRemotionProgress({
  durationInFrames,
  delayInFrames = 0,
}: RemotionTimingProps = {}): number {
  const frame = useCurrentFrame();
  const config = useVideoConfig();
  const d = durationInFrames ?? Math.max(1, config.durationInFrames - delayInFrames);
  return frameProgress(frame, d, delayInFrames);
}

/**
 * Returns a converter from seconds to frames at the current composition's fps.
 *
 * @example
 * const s = useSeconds();
 * <Counter from={0} to={100} durationInFrames={s(1.5)} delayInFrames={s(0.5)} />
 */
export function useSeconds(): (seconds: number) => number {
  const { fps } = useVideoConfig();
  return useCallback((seconds: number) => secondsToFrames(seconds, fps), [fps]);
}
