import { SparklineView, type SparklineViewProps } from "../views/SparklineView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionSparklineProps = SparklineViewProps & RemotionTimingProps;

/**
 * Sparkline for Remotion. A small trend line without axes, drawn left to right.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <Sparkline values={[3, 5, 4, 8, 12, 11, 16]} trendColor durationInFrames={36} />
 */
export function Sparkline({ durationInFrames, delayInFrames, ...props }: RemotionSparklineProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <SparklineView progress={progress} {...props} />;
}
