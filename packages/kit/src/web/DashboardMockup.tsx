"use client";

import {
  DashboardMockupView,
  type DashboardMockupViewProps,
} from "../views/DashboardMockupView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebDashboardMockupProps = DashboardMockupViewProps & WebTimingProps;

/**
 * DashboardMockup for the web. A generic app dashboard whose panels hold your content.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2400).
 *
 * @example
 * <DashboardMockup title="Acme" nav={["Overview", "Revenue"]} panels={[<BarChart key="a" data={data} />]} />
 */
export function DashboardMockup({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebDashboardMockupProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2400,
  );
  return <DashboardMockupView ref={ref} progress={progress} {...props} />;
}
