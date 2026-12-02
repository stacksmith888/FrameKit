import { KpiCardView, type KpiCardViewProps } from "../views/KpiCardView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionKpiCardProps = KpiCardViewProps & RemotionTimingProps;

/**
 * KpiCard for Remotion. A metric card: the value counts up, then the delta badge slides in.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <KpiCard label="MRR" value={48200} prefix="$" delta={12.4} durationInFrames={45} />
 */
export function KpiCard({ durationInFrames, delayInFrames, ...props }: RemotionKpiCardProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <KpiCardView progress={progress} {...props} />;
}
