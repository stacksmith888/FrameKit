"use client";

import { WordRevealView, type WordRevealViewProps } from "../views/WordRevealView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebWordRevealProps = WordRevealViewProps & WebTimingProps;

/**
 * WordReveal for the web. Reveals text word by word (or letter by letter).
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1200).
 *
 * @example
 * <WordReveal as="h2" text="Ship faster with FrameKit" />
 */
export function WordReveal({ durationMs, delayMs, trigger, loop, ...props }: WebWordRevealProps) {
  const { ref, progress } = useWebAnimation<HTMLElement>(
    { durationMs, delayMs, trigger, loop },
    1200,
  );
  return <WordRevealView ref={ref} progress={progress} {...props} />;
}
