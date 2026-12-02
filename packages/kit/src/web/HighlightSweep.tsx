"use client";

import { HighlightSweepView, type HighlightSweepViewProps } from "../views/HighlightSweepView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebHighlightSweepProps = HighlightSweepViewProps & WebTimingProps;

/**
 * HighlightSweep for the web. Sweeps a marker highlight across key phrases.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1000).
 *
 * @example
 * <HighlightSweep text="Cut onboarding time in half" highlight="in half" />
 */
export function HighlightSweep({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebHighlightSweepProps) {
  const { ref, progress } = useWebAnimation<HTMLElement>(
    { durationMs, delayMs, trigger, loop },
    1000,
  );
  return <HighlightSweepView ref={ref} progress={progress} {...props} />;
}
