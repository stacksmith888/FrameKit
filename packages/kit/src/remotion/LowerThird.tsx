import { LowerThirdView, type LowerThirdViewProps } from "../views/LowerThirdView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionLowerThirdProps = LowerThirdViewProps & RemotionTimingProps;

/**
 * LowerThird for Remotion. A name and role caption that wipes in (and optionally out).
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <LowerThird name="Ada Park" role="CTO, Northwind" durationInFrames={45} />
 */
export function LowerThird({ durationInFrames, delayInFrames, ...props }: RemotionLowerThirdProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <LowerThirdView progress={progress} {...props} />;
}
