"use client";

import {
  GradientBackdropView,
  type GradientBackdropViewProps,
} from "../views/GradientBackdropView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebGradientBackdropProps = GradientBackdropViewProps & WebTimingProps;

/**
 * GradientBackdrop for the web. Soft color fields drifting slowly behind its content.
 * Starts on load or when scrolled into view (default) and loops (default), one turn every
 * `durationMs` (default 12000). Visitors who prefer reduced motion see it still.
 *
 * @example
 * <GradientBackdrop colors={["primary", "accent"]} className="rounded-xl p-12"><h2>Hello</h2></GradientBackdrop>
 */
export function GradientBackdrop({
  durationMs,
  delayMs,
  trigger,
  loop = true,
  ...props
}: WebGradientBackdropProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    12000,
  );
  return <GradientBackdropView ref={ref} progress={progress} {...props} />;
}
