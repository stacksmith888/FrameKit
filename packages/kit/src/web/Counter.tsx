"use client";

import { CounterView, type CounterViewProps } from "../views/CounterView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebCounterProps = CounterViewProps & WebTimingProps;

/**
 * AnimatedCounter for the web. Counts from `from` to `to`.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1200).
 *
 * @example
 * <Counter from={0} to={12840} prefix="$" />
 */
export function Counter({ durationMs, delayMs, trigger, loop, ...props }: WebCounterProps) {
  const { ref, progress } = useWebAnimation<HTMLSpanElement>(
    { durationMs, delayMs, trigger, loop },
    1200,
  );
  return <CounterView ref={ref} progress={progress} {...props} />;
}

/** Alias of {@link Counter}, matching the catalog name. */
export const AnimatedCounter = Counter;
