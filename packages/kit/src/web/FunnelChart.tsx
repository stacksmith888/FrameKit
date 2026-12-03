"use client";

import { FunnelChartView, type FunnelChartViewProps } from "../views/FunnelChartView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebFunnelChartProps = FunnelChartViewProps & WebTimingProps;

/**
 * FunnelChart for the web. Stages grow in from the top, with the conversion between them.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2200).
 *
 * @example
 * <FunnelChart stages={[{ label: "Visits", value: 48200 }, { label: "Signups", value: 6240 }, { label: "Paying", value: 612 }]} />
 */
export function FunnelChart({ durationMs, delayMs, trigger, loop, ...props }: WebFunnelChartProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2200,
  );
  return <FunnelChartView ref={ref} progress={progress} {...props} />;
}
