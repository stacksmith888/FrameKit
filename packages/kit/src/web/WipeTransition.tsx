"use client";

import { WipeTransitionView, type WipeTransitionViewProps } from "../views/WipeTransitionView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebWipeTransitionProps = WipeTransitionViewProps & WebTimingProps;

/**
 * WipeTransition for the web. Wipes from one piece of content to another, linearly or as a circle.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1000).
 *
 * @example
 * <WipeTransition from={<Old />} to={<New />} direction="right" />
 */
export function WipeTransition({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebWipeTransitionProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1000,
  );
  return <WipeTransitionView ref={ref} progress={progress} {...props} />;
}
