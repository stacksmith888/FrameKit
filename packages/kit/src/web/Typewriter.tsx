"use client";

import { TypewriterView, type TypewriterViewProps } from "../views/TypewriterView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebTypewriterProps = TypewriterViewProps & WebTimingProps;

/**
 * Typewriter for the web. Types text out with a caret and a natural, seeded rhythm.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2000).
 *
 * @example
 * <Typewriter text="npm i @framekit/kit" />
 */
export function Typewriter({ durationMs, delayMs, trigger, loop, ...props }: WebTypewriterProps) {
  const { ref, progress } = useWebAnimation<HTMLElement>(
    { durationMs, delayMs, trigger, loop },
    2000,
  );
  return <TypewriterView ref={ref} progress={progress} {...props} />;
}
