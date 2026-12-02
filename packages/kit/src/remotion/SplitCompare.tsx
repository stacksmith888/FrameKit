import { SplitCompareView, type SplitCompareViewProps } from "../views/SplitCompareView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionSplitCompareProps = SplitCompareViewProps & RemotionTimingProps;

/**
 * SplitCompare for Remotion. A before/after slider whose divider sweeps across.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <SplitCompare before={<Old durationInFrames={45} />} after={<New />} />
 */
export function SplitCompare({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionSplitCompareProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <SplitCompareView progress={progress} {...props} />;
}
