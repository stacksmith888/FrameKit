"use client";

import { SparklineView, type SparklineViewProps } from "../views/SparklineView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebSparklineProps = SparklineViewProps & WebTimingProps;

/**
 * Sparkline for the web. A small trend line without axes, drawn left to right.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1400).
 *
 * @example
 * <Sparkline values={[3, 5, 4, 8, 12, 11, 16]} trendColor />
 */
export function Sparkline({ durationMs, delayMs, trigger, loop, ...props }: WebSparklineProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1400,
  );
  return <SparklineView ref={ref} progress={progress} {...props} />;
}
