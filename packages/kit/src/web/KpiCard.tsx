"use client";

import { KpiCardView, type KpiCardViewProps } from "../views/KpiCardView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebKpiCardProps = KpiCardViewProps & WebTimingProps;

/**
 * KpiCard for the web. A metric card: the value counts up, then the delta badge slides in.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1600).
 *
 * @example
 * <KpiCard label="MRR" value={48200} prefix="$" delta={12.4} />
 */
export function KpiCard({ durationMs, delayMs, trigger, loop, ...props }: WebKpiCardProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1600,
  );
  return <KpiCardView ref={ref} progress={progress} {...props} />;
}
