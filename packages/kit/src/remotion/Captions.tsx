import { useVideoConfig } from "remotion";
import { captionsLengthMs } from "../core/captions.js";
import { CaptionsView, type CaptionsViewProps } from "../views/CaptionsView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionCaptionsProps = CaptionsViewProps & RemotionTimingProps;

/**
 * Captions for Remotion. Word-by-word captions synced to a transcript, the spoken word highlighted.
 * By default it runs for the length of the transcript (`lengthMs`), so word times match the
 * video's clock: start it together with the audio (same `<Sequence>` or `delayInFrames`).
 *
 * @example
 * <Captions words={[{ word: "Hello", startMs: 0, endMs: 400 }, { word: "world", startMs: 400, endMs: 900 }]} />
 */
export function Captions({ durationInFrames, delayInFrames, ...props }: RemotionCaptionsProps) {
  const { fps } = useVideoConfig();
  const lengthMs = props.lengthMs ?? captionsLengthMs(props.words ?? [], props.holdMs);
  const progress = useRemotionProgress({
    durationInFrames: durationInFrames ?? Math.max(1, Math.round((lengthMs / 1000) * fps)),
    delayInFrames,
  });
  return <CaptionsView progress={progress} {...props} lengthMs={lengthMs} />;
}
