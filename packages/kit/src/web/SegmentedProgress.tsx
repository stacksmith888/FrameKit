"use client";

import {
  SegmentedProgressView,
  type SegmentedProgressViewProps,
} from "../views/SegmentedProgressView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebSegmentedProgressProps = SegmentedProgressViewProps & WebTimingProps;

/**
 * SegmentedProgress for the web. A story-style progress bar: segments that fill one after another.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 6000).
 *
 * @example
 * <SegmentedProgress segments={5} className="w-[480px]" />
 */
export function SegmentedProgress({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebSegmentedProgressProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    6000,
  );
  return <SegmentedProgressView ref={ref} progress={progress} {...props} />;
}
