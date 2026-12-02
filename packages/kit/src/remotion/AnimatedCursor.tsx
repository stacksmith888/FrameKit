import { AnimatedCursorView, type AnimatedCursorViewProps } from "../views/AnimatedCursorView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionAnimatedCursorProps = AnimatedCursorViewProps & RemotionTimingProps;

/**
 * AnimatedCursor for Remotion. A cursor that glides between waypoints and clicks with a ripple.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <AnimatedCursor waypoints={[{ x: 20, y: 30 }, { x: 70, y: 60, click: true }]} durationInFrames={45} />
 */
export function AnimatedCursor({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionAnimatedCursorProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <AnimatedCursorView progress={progress} {...props} />;
}
