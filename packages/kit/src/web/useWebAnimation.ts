"use client";

import { useRef } from "react";
import { useWebProgress, type WebTimingProps } from "./useWebProgress.js";

/**
 * The shared body of every web adapter: a ref for the in-view trigger plus the progress
 * value, with the component's own default duration.
 */
export function useWebAnimation<T extends Element>(
  { durationMs, delayMs, trigger = "inView", loop }: WebTimingProps,
  defaultDurationMs: number,
) {
  const ref = useRef<T>(null);
  const progress = useWebProgress({
    ref,
    durationMs: durationMs ?? defaultDurationMs,
    delayMs,
    trigger,
    loop,
  });
  return { ref, progress };
}
