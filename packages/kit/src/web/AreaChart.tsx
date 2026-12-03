"use client";

import { AreaChartView, type AreaChartViewProps } from "../views/AreaChartView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebAreaChartProps = AreaChartViewProps & WebTimingProps;

/**
 * AreaChart for the web. Stacked or overlapping areas that rise from the baseline.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2000).
 *
 * @example
 * <AreaChart labels={["Q1", "Q2", "Q3"]} series={[{ name: "Pro", values: [12, 18, 27] }, { name: "Team", values: [4, 9, 15] }]} />
 */
export function AreaChart({ durationMs, delayMs, trigger, loop, ...props }: WebAreaChartProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2000,
  );
  return <AreaChartView ref={ref} progress={progress} {...props} />;
}
