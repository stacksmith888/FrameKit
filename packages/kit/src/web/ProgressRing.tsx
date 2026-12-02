"use client";

import { ProgressRingView, type ProgressRingViewProps } from "../views/ProgressRingView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebProgressRingProps = ProgressRingViewProps & WebTimingProps;

/**
 * ProgressRing / Donut for the web. A ring that fills to `value`, or a donut whose `segments` sweep in.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1400).
 *
 * @example
 * <ProgressRing value={72} label="Uptime goal" />
 */
export function ProgressRing({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebProgressRingProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1400,
  );
  return <ProgressRingView ref={ref} progress={progress} {...props} />;
}
