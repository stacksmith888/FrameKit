import { FunnelChartView, type FunnelChartViewProps } from "../views/FunnelChartView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionFunnelChartProps = FunnelChartViewProps & RemotionTimingProps;

/**
 * FunnelChart for Remotion. Stages grow in from the top, with the conversion between them.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <FunnelChart stages={[{ label: "Visits", value: 48200 }, { label: "Signups", value: 6240 }, { label: "Paying", value: 612 }]} durationInFrames={66} />
 */
export function FunnelChart({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionFunnelChartProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <FunnelChartView progress={progress} {...props} />;
}
