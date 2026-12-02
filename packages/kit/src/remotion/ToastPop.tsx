import { ToastPopView, type ToastPopViewProps } from "../views/ToastPopView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionToastPopProps = ToastPopViewProps & RemotionTimingProps;

/**
 * ToastPop for Remotion. A notification toast that springs in (and optionally out).
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <ToastPop title="Deploy finished" description="Production is live." durationInFrames={45} />
 */
export function ToastPop({ durationInFrames, delayInFrames, ...props }: RemotionToastPopProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <ToastPopView progress={progress} {...props} />;
}
