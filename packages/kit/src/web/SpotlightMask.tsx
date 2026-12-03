"use client";

import { SpotlightMaskView, type SpotlightMaskViewProps } from "../views/SpotlightMaskView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebSpotlightMaskProps = SpotlightMaskViewProps & WebTimingProps;

/**
 * SpotlightMask for the web. Dims everything but one area, moving from spot to spot.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 4500).
 *
 * @example
 * <SpotlightMask spots={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3, label: "Revenue" }]}><img src="/dashboard.png" alt="" /></SpotlightMask>
 */
export function SpotlightMask({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebSpotlightMaskProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    4500,
  );
  return <SpotlightMaskView ref={ref} progress={progress} {...props} />;
}
