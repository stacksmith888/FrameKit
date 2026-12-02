import { StaggerListView, type StaggerListViewProps } from "../views/StaggerListView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionStaggerListProps = StaggerListViewProps & RemotionTimingProps;

/**
 * StaggerList for Remotion. List items enter one after another.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <StaggerList items={["Fast", "Typed", "Deterministic"]} marker="check" durationInFrames={45} />
 */
export function StaggerList({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionStaggerListProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <StaggerListView progress={progress} {...props} />;
}
