"use client";

import {
  KineticHeadlineView,
  type KineticHeadlineViewProps,
} from "../views/KineticHeadlineView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebKineticHeadlineProps = KineticHeadlineViewProps & WebTimingProps;

/**
 * KineticHeadline for the web. A headline whose words land one by one, emphasized words in color.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1800).
 *
 * @example
 * <KineticHeadline text={"Ship videos\nas fast as code"} emphasis={["fast"]} />
 */
export function KineticHeadline({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebKineticHeadlineProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1800,
  );
  return <KineticHeadlineView ref={ref} progress={progress} {...props} />;
}
