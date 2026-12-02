"use client";

import { BrowserFrameView, type BrowserFrameViewProps } from "../views/BrowserFrameView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebBrowserFrameProps = BrowserFrameViewProps & WebTimingProps;

/**
 * BrowserFrame for the web. A browser window that enters, then shows its children or a scrolling screenshot.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1200).
 *
 * @example
 * <BrowserFrame url="app.acme.com" screenshot="/dashboard.png" />
 */
export function BrowserFrame({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebBrowserFrameProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1200,
  );
  return <BrowserFrameView ref={ref} progress={progress} {...props} />;
}
