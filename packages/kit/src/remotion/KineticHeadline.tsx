import {
  KineticHeadlineView,
  type KineticHeadlineViewProps,
} from "../views/KineticHeadlineView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionKineticHeadlineProps = KineticHeadlineViewProps & RemotionTimingProps;

/**
 * KineticHeadline for Remotion. A headline whose words land one by one, emphasized words in color.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <KineticHeadline text={"Ship videos\nas fast as code"} emphasis={["fast"]} durationInFrames={54} />
 */
export function KineticHeadline({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionKineticHeadlineProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <KineticHeadlineView progress={progress} {...props} />;
}
