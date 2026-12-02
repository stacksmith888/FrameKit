"use client";

import { PhoneFrameView, type PhoneFrameViewProps } from "../views/PhoneFrameView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebPhoneFrameProps = PhoneFrameViewProps & WebTimingProps;

/**
 * PhoneFrame for the web. A phone that enters, then shows its children or a scrolling screenshot.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1200).
 *
 * @example
 * <PhoneFrame screenshot="/app.png" scroll={0.4} />
 */
export function PhoneFrame({ durationMs, delayMs, trigger, loop, ...props }: WebPhoneFrameProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1200,
  );
  return <PhoneFrameView ref={ref} progress={progress} {...props} />;
}
