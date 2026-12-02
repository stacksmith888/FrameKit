"use client";

import { ToastPopView, type ToastPopViewProps } from "../views/ToastPopView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebToastPopProps = ToastPopViewProps & WebTimingProps;

/**
 * ToastPop for the web. A notification toast that springs in (and optionally out).
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1600).
 *
 * @example
 * <ToastPop title="Deploy finished" description="Production is live." />
 */
export function ToastPop({ durationMs, delayMs, trigger, loop, ...props }: WebToastPopProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1600,
  );
  return <ToastPopView ref={ref} progress={progress} {...props} />;
}
