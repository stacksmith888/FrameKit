import { GridRevealView, type GridRevealViewProps } from "../views/GridRevealView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionGridRevealProps = GridRevealViewProps & RemotionTimingProps;

/**
 * GridReveal for Remotion. Grid cells enter in a row, column, diagonal, center-out or seeded random order.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <GridReveal columns={3} pattern="diagonal" items={cards} durationInFrames={45} />
 */
export function GridReveal({ durationInFrames, delayInFrames, ...props }: RemotionGridRevealProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <GridRevealView progress={progress} {...props} />;
}
