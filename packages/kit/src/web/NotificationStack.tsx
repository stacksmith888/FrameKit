"use client";

import {
  NotificationStackView,
  type NotificationStackViewProps,
} from "../views/NotificationStackView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebNotificationStackProps = NotificationStackViewProps & WebTimingProps;

/**
 * NotificationStack for the web. Notifications arrive one by one and stack up.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 4000).
 *
 * @example
 * <NotificationStack notifications={[{ app: "Billing", title: "New subscription" }, { app: "Deploys", title: "v4.2 is live" }]} />
 */
export function NotificationStack({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebNotificationStackProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    4000,
  );
  return <NotificationStackView ref={ref} progress={progress} {...props} />;
}
