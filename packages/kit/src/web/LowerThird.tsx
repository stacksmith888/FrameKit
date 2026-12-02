"use client";

import { LowerThirdView, type LowerThirdViewProps } from "../views/LowerThirdView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebLowerThirdProps = LowerThirdViewProps & WebTimingProps;

/**
 * LowerThird for the web. A name and role caption that wipes in (and optionally out).
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1400).
 *
 * @example
 * <LowerThird name="Ada Park" role="CTO, Northwind" />
 */
export function LowerThird({ durationMs, delayMs, trigger, loop, ...props }: WebLowerThirdProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1400,
  );
  return <LowerThirdView ref={ref} progress={progress} {...props} />;
}
