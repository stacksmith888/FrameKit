"use client";

import { ComparisonBarsView, type ComparisonBarsViewProps } from "../views/ComparisonBarsView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebComparisonBarsProps = ComparisonBarsViewProps & WebTimingProps;

/**
 * ComparisonBars for the web. Before vs after bars per row, with the percent change.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1800).
 *
 * @example
 * <ComparisonBars items={[{ label: "Build time", before: 92, after: 31 }]} lowerIsBetter />
 */
export function ComparisonBars({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebComparisonBarsProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1800,
  );
  return <ComparisonBarsView ref={ref} progress={progress} {...props} />;
}
