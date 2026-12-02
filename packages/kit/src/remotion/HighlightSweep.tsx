import { HighlightSweepView, type HighlightSweepViewProps } from "../views/HighlightSweepView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionHighlightSweepProps = HighlightSweepViewProps & RemotionTimingProps;

/**
 * HighlightSweep for Remotion. Sweeps a marker highlight across key phrases.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <HighlightSweep text="Cut onboarding time in half" highlight="in half" durationInFrames={45} />
 */
export function HighlightSweep({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionHighlightSweepProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <HighlightSweepView progress={progress} {...props} />;
}
