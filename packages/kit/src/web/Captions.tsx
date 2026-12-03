"use client";

import { captionsLengthMs } from "../core/captions.js";
import { CaptionsView, type CaptionsViewProps } from "../views/CaptionsView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebCaptionsProps = CaptionsViewProps & WebTimingProps;

/**
 * Captions for the web. Word-by-word captions synced to a transcript, the spoken word highlighted.
 * Animates on load or when scrolled into view (default) in real time: `durationMs` defaults to
 * the transcript's length (`lengthMs`). A different `durationMs` plays it faster or slower.
 *
 * @example
 * <Captions words={[{ word: "Hello", startMs: 0, endMs: 400 }, { word: "world", startMs: 400, endMs: 900 }]} />
 */
export function Captions({ durationMs, delayMs, trigger, loop, ...props }: WebCaptionsProps) {
  const lengthMs = props.lengthMs ?? captionsLengthMs(props.words ?? [], props.holdMs);
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    lengthMs,
  );
  return <CaptionsView ref={ref} progress={progress} {...props} lengthMs={lengthMs} />;
}
