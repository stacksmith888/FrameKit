"use client";

import { SplitCompareView, type SplitCompareViewProps } from "../views/SplitCompareView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebSplitCompareProps = SplitCompareViewProps & WebTimingProps;

/**
 * SplitCompare for the web. A before/after slider whose divider sweeps across.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2400).
 *
 * @example
 * <SplitCompare before={<Old />} after={<New />} />
 */
export function SplitCompare({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebSplitCompareProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2400,
  );
  return <SplitCompareView ref={ref} progress={progress} {...props} />;
}
