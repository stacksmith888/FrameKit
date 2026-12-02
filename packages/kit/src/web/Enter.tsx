"use client";

import { EnterView, type EnterViewProps } from "../views/EnterView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebEnterProps = EnterViewProps & WebTimingProps;

/**
 * Enter for the web. Wraps any content and fades, slides, zooms or un-blurs it in.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 800).
 *
 * @example
 * <Enter effect="rise"><Card /></Enter>
 */
export function Enter({ durationMs, delayMs, trigger, loop, ...props }: WebEnterProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    800,
  );
  return <EnterView ref={ref} progress={progress} {...props} />;
}
