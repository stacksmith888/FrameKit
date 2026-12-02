"use client";

import { BarChartView, type BarChartViewProps } from "../views/BarChartView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebBarChartProps = BarChartViewProps & WebTimingProps;

/**
 * BarChart for the web. Bars grow in one after another, with values counting up.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1400).
 *
 * @example
 * <BarChart data={[{ label: "Jan", value: 120 }, { label: "Feb", value: 180 }]} />
 */
export function BarChart({ durationMs, delayMs, trigger, loop, ...props }: WebBarChartProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1400,
  );
  return <BarChartView ref={ref} progress={progress} {...props} />;
}
