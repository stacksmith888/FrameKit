"use client";

import { CameraZoomView, type CameraZoomViewProps } from "../views/CameraZoomView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebCameraZoomProps = CameraZoomViewProps & WebTimingProps;

/**
 * CameraZoom for the web. Zooms and pans over its content from region to region.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 5000).
 *
 * @example
 * <CameraZoom regions={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3 }]}><img src="/dashboard.png" alt="" /></CameraZoom>
 */
export function CameraZoom({ durationMs, delayMs, trigger, loop, ...props }: WebCameraZoomProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    5000,
  );
  return <CameraZoomView ref={ref} progress={progress} {...props} />;
}
