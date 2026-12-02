import { TypewriterView, type TypewriterViewProps } from "../views/TypewriterView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionTypewriterProps = TypewriterViewProps & RemotionTimingProps;

/**
 * Typewriter for Remotion. Types text out with a caret and a natural, seeded rhythm.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <Typewriter text="npm i @framekit/kit" durationInFrames={45} />
 */
export function Typewriter({ durationInFrames, delayInFrames, ...props }: RemotionTypewriterProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <TypewriterView progress={progress} {...props} />;
}
