import { RaceBarChartView, type RaceBarChartViewProps } from "../views/RaceBarChartView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionRaceBarChartProps = RaceBarChartViewProps & RemotionTimingProps;

/**
 * RaceBarChart for Remotion. Bars race through the periods, overtaking each other.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <RaceBarChart periods={["2024", "2025", "2026"]} series={[{ name: "A", values: [3, 8, 12] }, { name: "B", values: [6, 7, 9] }]} durationInFrames={180} />
 */
export function RaceBarChart({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionRaceBarChartProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <RaceBarChartView progress={progress} {...props} />;
}
