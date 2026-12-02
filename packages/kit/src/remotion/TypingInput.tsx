import { TypingInputView, type TypingInputViewProps } from "../views/TypingInputView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionTypingInputProps = TypingInputViewProps & RemotionTimingProps;

/**
 * TypingInput for Remotion. A mock input that focuses, types its text and presses its button.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <TypingInput text="ada@northwind.io" icon="mail" buttonLabel="Join" durationInFrames={45} />
 */
export function TypingInput({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionTypingInputProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <TypingInputView progress={progress} {...props} />;
}
