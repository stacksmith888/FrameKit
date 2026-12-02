"use client";

import { CodeTyperView, type CodeTyperViewProps } from "../views/CodeTyperView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebCodeTyperProps = CodeTyperViewProps & WebTimingProps;

/**
 * CodeTyper for the web. Types syntax-highlighted code into an editor window.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 3000).
 *
 * @example
 * <CodeTyper language="ts" code="const x = 1;" />
 */
export function CodeTyper({ durationMs, delayMs, trigger, loop, ...props }: WebCodeTyperProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    3000,
  );
  return <CodeTyperView ref={ref} progress={progress} {...props} />;
}
