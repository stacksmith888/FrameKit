"use client";

import { TerminalTyperView, type TerminalTyperViewProps } from "../views/TerminalTyperView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebTerminalTyperProps = TerminalTyperViewProps & WebTimingProps;

/**
 * TerminalTyper for the web. Commands type out in a terminal and print their output.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 5000).
 *
 * @example
 * <TerminalTyper steps={[{ command: "npx acme init", output: ["✓ Done"] }]} />
 */
export function TerminalTyper({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebTerminalTyperProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    5000,
  );
  return <TerminalTyperView ref={ref} progress={progress} {...props} />;
}
