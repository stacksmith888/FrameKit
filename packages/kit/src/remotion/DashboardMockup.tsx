import {
  DashboardMockupView,
  type DashboardMockupViewProps,
} from "../views/DashboardMockupView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionDashboardMockupProps = DashboardMockupViewProps & RemotionTimingProps;

/**
 * DashboardMockup for Remotion. A generic app dashboard whose panels hold your content.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <DashboardMockup title="Acme" nav={["Overview", "Revenue"]} panels={[<BarChart key="a" data={data} />]} durationInFrames={72} />
 */
export function DashboardMockup({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionDashboardMockupProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <DashboardMockupView progress={progress} {...props} />;
}
