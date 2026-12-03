"use client";

import {
  ContributionHeatmapView,
  type ContributionHeatmapViewProps,
} from "../views/ContributionHeatmapView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebContributionHeatmapProps = ContributionHeatmapViewProps & WebTimingProps;

/**
 * ContributionHeatmap for the web. A calendar heatmap that fills in day by day while the total counts up.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2200).
 *
 * @example
 * <ContributionHeatmap startDate="2026-01-01" values={dailyCounts} unit="commits" />
 */
export function ContributionHeatmap({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebContributionHeatmapProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2200,
  );
  return <ContributionHeatmapView ref={ref} progress={progress} {...props} />;
}
