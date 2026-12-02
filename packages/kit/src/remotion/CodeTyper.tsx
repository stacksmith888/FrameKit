import { CodeTyperView, type CodeTyperViewProps } from "../views/CodeTyperView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionCodeTyperProps = CodeTyperViewProps & RemotionTimingProps;

/**
 * CodeTyper for Remotion. Types syntax-highlighted code into an editor window.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <CodeTyper language="ts" code="const x = 1;" durationInFrames={45} />
 */
export function CodeTyper({ durationInFrames, delayInFrames, ...props }: RemotionCodeTyperProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <CodeTyperView progress={progress} {...props} />;
}
