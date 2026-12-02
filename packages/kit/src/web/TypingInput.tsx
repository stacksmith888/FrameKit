"use client";

import { TypingInputView, type TypingInputViewProps } from "../views/TypingInputView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebTypingInputProps = TypingInputViewProps & WebTimingProps;

/**
 * TypingInput for the web. A mock input that focuses, types its text and presses its button.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2400).
 *
 * @example
 * <TypingInput text="ada@northwind.io" icon="mail" buttonLabel="Join" />
 */
export function TypingInput({ durationMs, delayMs, trigger, loop, ...props }: WebTypingInputProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2400,
  );
  return <TypingInputView ref={ref} progress={progress} {...props} />;
}
