"use client";

import { LineChartView, type LineChartViewProps } from "../views/LineChartView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebLineChartProps = LineChartViewProps & WebTimingProps;

/**
 * LineChart for the web. Lines draw on from left to right.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1800).
 *
 * @example
 * <LineChart labels={["Q1", "Q2", "Q3"]} series={[{ name: "MRR", values: [12, 18, 27] }]} />
 */
export function LineChart({ durationMs, delayMs, trigger, loop, ...props }: WebLineChartProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1800,
  );
  return <LineChartView ref={ref} progress={progress} {...props} />;
}
