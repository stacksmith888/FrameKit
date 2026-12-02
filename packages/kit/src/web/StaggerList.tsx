"use client";

import { StaggerListView, type StaggerListViewProps } from "../views/StaggerListView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebStaggerListProps = StaggerListViewProps & WebTimingProps;

/**
 * StaggerList for the web. List items enter one after another.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1400).
 *
 * @example
 * <StaggerList items={["Fast", "Typed", "Deterministic"]} marker="check" />
 */
export function StaggerList({ durationMs, delayMs, trigger, loop, ...props }: WebStaggerListProps) {
  const { ref, progress } = useWebAnimation<HTMLElement>(
    { durationMs, delayMs, trigger, loop },
    1400,
  );
  return <StaggerListView ref={ref} progress={progress} {...props} />;
}
