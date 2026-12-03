import {
  SegmentedProgressView,
  type SegmentedProgressViewProps,
} from "../views/SegmentedProgressView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionSegmentedProgressProps = SegmentedProgressViewProps & RemotionTimingProps;

/**
 * SegmentedProgress for Remotion. A story-style progress bar: segments that fill one after
 * another. Give it the length of the parts it tracks, e.g. five tips of 7.5 s each:
 * `delayInFrames={s(4)} durationInFrames={s(5 * 7.5)}`; it is empty before and full after.
 *
 * @example
 * <SegmentedProgress segments={5} durationInFrames={1125} />
 */
export function SegmentedProgress({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionSegmentedProgressProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <SegmentedProgressView progress={progress} {...props} />;
}
