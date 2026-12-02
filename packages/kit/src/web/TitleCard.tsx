"use client";

import { TitleCardView, type TitleCardViewProps } from "../views/TitleCardView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebTitleCardProps = TitleCardViewProps & WebTimingProps;

/**
 * TitleCard for the web. Eyebrow, title words, subtitle and accent rule, in sequence.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1600).
 *
 * @example
 * <TitleCard eyebrow="Launch" title="Meet FrameKit 2.0" subtitle="Charts that animate everywhere." />
 */
export function TitleCard({ durationMs, delayMs, trigger, loop, ...props }: WebTitleCardProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1600,
  );
  return <TitleCardView ref={ref} progress={progress} {...props} />;
}
