import { AreaChartView, type AreaChartViewProps } from "../views/AreaChartView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionAreaChartProps = AreaChartViewProps & RemotionTimingProps;

/**
 * AreaChart for Remotion. Stacked or overlapping areas that rise from the baseline.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <AreaChart labels={["Q1", "Q2", "Q3"]} series={[{ name: "Pro", values: [12, 18, 27] }, { name: "Team", values: [4, 9, 15] }]} durationInFrames={50} />
 */
export function AreaChart({ durationInFrames, delayInFrames, ...props }: RemotionAreaChartProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <AreaChartView progress={progress} {...props} />;
}
