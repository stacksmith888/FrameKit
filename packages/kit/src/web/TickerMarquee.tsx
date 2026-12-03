"use client";

import { TickerMarqueeView, type TickerMarqueeViewProps } from "../views/TickerMarqueeView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebTickerMarqueeProps = TickerMarqueeViewProps & WebTimingProps;

/**
 * TickerMarquee for the web. A strip of items scrolling past in a seamless loop.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 8000).
 *
 * @example
 * <TickerMarquee label="Live" items={[{ text: "Signups", value: "1,284", change: 12.4 }, { text: "Churn", value: "1.8%", change: -0.4 }]} />
 */
export function TickerMarquee({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebTickerMarqueeProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    8000,
  );
  return <TickerMarqueeView ref={ref} progress={progress} {...props} />;
}
