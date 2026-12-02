"use client";

import { GridRevealView, type GridRevealViewProps } from "../views/GridRevealView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebGridRevealProps = GridRevealViewProps & WebTimingProps;

/**
 * GridReveal for the web. Grid cells enter in a row, column, diagonal, center-out or seeded random order.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1600).
 *
 * @example
 * <GridReveal columns={3} pattern="diagonal" items={cards} />
 */
export function GridReveal({ durationMs, delayMs, trigger, loop, ...props }: WebGridRevealProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1600,
  );
  return <GridRevealView ref={ref} progress={progress} {...props} />;
}
