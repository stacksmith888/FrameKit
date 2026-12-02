"use client";

import { useRef } from "react";
import { CounterView, type CounterViewProps } from "../views/CounterView.js";
import { useWebProgress, type WebTimingProps } from "./useWebProgress.js";

export type WebCounterProps = CounterViewProps & WebTimingProps;

/**
 * AnimatedCounter for the web. Counts from `from` to `to` on load or when scrolled into view.
 *
 * @example
 * <Counter from={0} to={12840} prefix="$" durationMs={1500} />
 */
export function Counter({
  durationMs = 1200,
  delayMs,
  trigger = "inView",
  loop,
  ...props
}: WebCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const progress = useWebProgress({ ref, durationMs, delayMs, trigger, loop });
  return <CounterView ref={ref} progress={progress} {...props} />;
}

/** Alias of {@link Counter}, matching the catalog name. */
export const AnimatedCounter = Counter;
