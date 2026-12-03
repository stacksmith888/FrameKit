import { TerminalTyperView, type TerminalTyperViewProps } from "../views/TerminalTyperView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionTerminalTyperProps = TerminalTyperViewProps & RemotionTimingProps;

/**
 * TerminalTyper for Remotion. Commands type out in a terminal and print their output.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <TerminalTyper steps={[{ command: "npx acme init", output: ["✓ Done"] }]} durationInFrames={150} />
 */
export function TerminalTyper({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionTerminalTyperProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <TerminalTyperView progress={progress} {...props} />;
}
