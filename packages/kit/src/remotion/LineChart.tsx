import { LineChartView, type LineChartViewProps } from "../views/LineChartView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionLineChartProps = LineChartViewProps & RemotionTimingProps;

/**
 * LineChart for Remotion. Lines draw on from left to right.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <LineChart labels={["Q1", "Q2", "Q3"]} series={[{ name: "MRR", values: [12, 18, 27] }]} durationInFrames={45} />
 */
export function LineChart({ durationInFrames, delayInFrames, ...props }: RemotionLineChartProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <LineChartView progress={progress} {...props} />;
}
