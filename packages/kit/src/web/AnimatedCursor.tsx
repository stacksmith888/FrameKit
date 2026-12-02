"use client";

import { AnimatedCursorView, type AnimatedCursorViewProps } from "../views/AnimatedCursorView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebAnimatedCursorProps = AnimatedCursorViewProps & WebTimingProps;

/**
 * AnimatedCursor for the web. A cursor that glides between waypoints and clicks with a ripple.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 3000).
 *
 * @example
 * <AnimatedCursor waypoints={[{ x: 20, y: 30 }, { x: 70, y: 60, click: true }]} />
 */
export function AnimatedCursor({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebAnimatedCursorProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    3000,
  );
  return <AnimatedCursorView ref={ref} progress={progress} {...props} />;
}
