import { ComparisonBarsView, type ComparisonBarsViewProps } from "../views/ComparisonBarsView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionComparisonBarsProps = ComparisonBarsViewProps & RemotionTimingProps;

/**
 * ComparisonBars for Remotion. Before vs after bars per row, with the percent change.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <ComparisonBars items={[{ label: "Build time", before: 92, after: 31 }]} lowerIsBetter durationInFrames={45} />
 */
export function ComparisonBars({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionComparisonBarsProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <ComparisonBarsView progress={progress} {...props} />;
}
