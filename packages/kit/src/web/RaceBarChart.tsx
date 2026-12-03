"use client";

import { RaceBarChartView, type RaceBarChartViewProps } from "../views/RaceBarChartView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebRaceBarChartProps = RaceBarChartViewProps & WebTimingProps;

/**
 * RaceBarChart for the web. Bars race through the periods, overtaking each other.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 6000).
 *
 * @example
 * <RaceBarChart periods={["2024", "2025", "2026"]} series={[{ name: "A", values: [3, 8, 12] }, { name: "B", values: [6, 7, 9] }]} />
 */
export function RaceBarChart({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebRaceBarChartProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    6000,
  );
  return <RaceBarChartView ref={ref} progress={progress} {...props} />;
}
