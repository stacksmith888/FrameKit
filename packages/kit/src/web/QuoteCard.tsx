"use client";

import { QuoteCardView, type QuoteCardViewProps } from "../views/QuoteCardView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebQuoteCardProps = QuoteCardViewProps & WebTimingProps;

/**
 * QuoteCard for the web. A testimonial card: quote words fade in, then the author slides in.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2400).
 *
 * @example
 * <QuoteCard quote="It just works." name="Ada Park" role="CTO, Northwind" />
 */
export function QuoteCard({ durationMs, delayMs, trigger, loop, ...props }: WebQuoteCardProps) {
  const { ref, progress } = useWebAnimation<HTMLElement>(
    { durationMs, delayMs, trigger, loop },
    2400,
  );
  return <QuoteCardView ref={ref} progress={progress} {...props} />;
}
