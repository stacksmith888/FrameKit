import { SpotlightMaskView, type SpotlightMaskViewProps } from "../views/SpotlightMaskView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionSpotlightMaskProps = SpotlightMaskViewProps & RemotionTimingProps;

/**
 * SpotlightMask for Remotion. Dims everything but one area, moving from spot to spot.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <SpotlightMask spots={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3, label: "Revenue" }]}><img src="/dashboard.png" alt="" /></SpotlightMask>
 */
export function SpotlightMask({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionSpotlightMaskProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <SpotlightMaskView progress={progress} {...props} />;
}
