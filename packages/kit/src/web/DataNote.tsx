"use client";

import { DataNoteView, type DataNoteViewProps } from "../views/DataNoteView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebDataNoteProps = DataNoteViewProps & WebTimingProps;

/**
 * DataNote for the web. A small pill that says where numbers come from, or that they are sample data.
 * Fades in on load or when scrolled into view (default), over `durationMs` (default 600).
 *
 * @example
 * <DataNote text="Sample data · fictional company" />
 */
export function DataNote({ durationMs, delayMs, trigger, loop, ...props }: WebDataNoteProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    600,
  );
  return <DataNoteView ref={ref} progress={progress} {...props} />;
}
