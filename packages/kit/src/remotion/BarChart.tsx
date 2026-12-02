import { BarChartView, type BarChartViewProps } from "../views/BarChartView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionBarChartProps = BarChartViewProps & RemotionTimingProps;

/**
 * BarChart for Remotion. Bars grow in one after another, with values counting up.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <BarChart data={[{ label: "Jan", value: 120 }, { label: "Feb", value: 180 }]} durationInFrames={45} />
 */
export function BarChart({ durationInFrames, delayInFrames, ...props }: RemotionBarChartProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <BarChartView progress={progress} {...props} />;
}
