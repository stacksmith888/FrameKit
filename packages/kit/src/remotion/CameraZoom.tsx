import { CameraZoomView, type CameraZoomViewProps } from "../views/CameraZoomView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionCameraZoomProps = CameraZoomViewProps & RemotionTimingProps;

/**
 * CameraZoom for Remotion. Zooms and pans over its content from region to region.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <CameraZoom regions={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3 }]}><img src="/dashboard.png" alt="" /></CameraZoom>
 */
export function CameraZoom({ durationInFrames, delayInFrames, ...props }: RemotionCameraZoomProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <CameraZoomView progress={progress} {...props} />;
}
