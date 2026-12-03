import {
  NotificationStackView,
  type NotificationStackViewProps,
} from "../views/NotificationStackView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionNotificationStackProps = NotificationStackViewProps & RemotionTimingProps;

/**
 * NotificationStack for Remotion. Notifications arrive one by one and stack up.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <NotificationStack notifications={[{ app: "Billing", title: "New subscription" }, { app: "Deploys", title: "v4.2 is live" }]} durationInFrames={120} />
 */
export function NotificationStack({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionNotificationStackProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <NotificationStackView progress={progress} {...props} />;
}
