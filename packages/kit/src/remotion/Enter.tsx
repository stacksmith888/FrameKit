import { EnterView, type EnterViewProps } from "../views/EnterView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionEnterProps = EnterViewProps & RemotionTimingProps;

/**
 * Enter for Remotion. Wraps any content and fades, slides, zooms or un-blurs it in.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <Enter effect="rise"><Card durationInFrames={45} /></Enter>
 */
export function Enter({ durationInFrames, delayInFrames, ...props }: RemotionEnterProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <EnterView progress={progress} {...props} />;
}
