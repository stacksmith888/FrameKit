import { ProgressRingView, type ProgressRingViewProps } from "../views/ProgressRingView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionProgressRingProps = ProgressRingViewProps & RemotionTimingProps;

/**
 * ProgressRing / Donut for Remotion. A ring that fills to `value`, or a donut whose `segments` sweep in.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <ProgressRing value={72} label="Uptime goal" durationInFrames={45} />
 */
export function ProgressRing({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionProgressRingProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <ProgressRingView progress={progress} {...props} />;
}
