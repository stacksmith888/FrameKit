import {
  ContributionHeatmapView,
  type ContributionHeatmapViewProps,
} from "../views/ContributionHeatmapView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionContributionHeatmapProps = ContributionHeatmapViewProps & RemotionTimingProps;

/**
 * ContributionHeatmap for Remotion. A calendar heatmap that fills in day by day while the total counts up.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <ContributionHeatmap startDate="2026-01-01" values={dailyCounts} unit="commits" durationInFrames={60} />
 */
export function ContributionHeatmap({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionContributionHeatmapProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <ContributionHeatmapView progress={progress} {...props} />;
}
