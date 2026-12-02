import { TitleCardView, type TitleCardViewProps } from "../views/TitleCardView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionTitleCardProps = TitleCardViewProps & RemotionTimingProps;

/**
 * TitleCard for Remotion. Eyebrow, title words, subtitle and accent rule, in sequence.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <TitleCard eyebrow="Launch" title="Meet FrameKit 2.0" subtitle="Charts that animate everywhere." durationInFrames={45} />
 */
export function TitleCard({ durationInFrames, delayInFrames, ...props }: RemotionTitleCardProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <TitleCardView progress={progress} {...props} />;
}
