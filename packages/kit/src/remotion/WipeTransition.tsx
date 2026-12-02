import { WipeTransitionView, type WipeTransitionViewProps } from "../views/WipeTransitionView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionWipeTransitionProps = WipeTransitionViewProps & RemotionTimingProps;

/**
 * WipeTransition for Remotion. Wipes from one piece of content to another, linearly or as a circle.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <WipeTransition from={<Old durationInFrames={45} />} to={<New />} direction="right" />
 */
export function WipeTransition({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionWipeTransitionProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <WipeTransitionView progress={progress} {...props} />;
}
