import {
  GradientBackdropView,
  type GradientBackdropViewProps,
} from "../views/GradientBackdropView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionGradientBackdropProps = GradientBackdropViewProps & RemotionTimingProps;

/**
 * GradientBackdrop for Remotion. Soft color fields drifting slowly behind its content, `turns`
 * full circles over the animation (by default the whole composition or `<Sequence>`).
 *
 * @example
 * <GradientBackdrop colors={["#1d4ed8", "#0d9488", "#7c3aed"]} base="#07090f" turns={2} className="absolute inset-0" />
 */
export function GradientBackdrop({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionGradientBackdropProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <GradientBackdropView progress={progress} {...props} />;
}
