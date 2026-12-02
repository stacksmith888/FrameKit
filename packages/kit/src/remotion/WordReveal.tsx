import { WordRevealView, type WordRevealViewProps } from "../views/WordRevealView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionWordRevealProps = WordRevealViewProps & RemotionTimingProps;

/**
 * WordReveal for Remotion. Reveals text word by word (or letter by letter).
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <WordReveal as="h2" text="Ship faster with FrameKit" durationInFrames={45} />
 */
export function WordReveal({ durationInFrames, delayInFrames, ...props }: RemotionWordRevealProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <WordRevealView progress={progress} {...props} />;
}
