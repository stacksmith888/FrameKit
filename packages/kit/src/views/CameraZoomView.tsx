import type { ReactNode, Ref } from "react";
import { cameraZoomState, type CameraZoomProps } from "../core/cameraZoom.js";
import { cx } from "../core/cx.js";

export type CameraZoomViewProps = CameraZoomProps & {
  /** The content the camera moves over, e.g. a screenshot or a dashboard. It fills the frame. */
  children?: ReactNode;
  /** Accessible description. Default: the tour's regions. */
  ariaLabel?: string;
  /** Aspect ratio of the frame (CSS). Default `"16 / 10"`. */
  aspectRatio?: string;
  /** Extra classes for the frame. Set its width here. */
  className?: string;
};

/**
 * Draws one frame of CameraZoom: a frame that zooms and pans over its content, from region to
 * region, never past the content's edges.
 */
export function CameraZoomView({
  progress,
  ref,
  children,
  ariaLabel,
  aspectRatio = "16 / 10",
  className,
  ...p
}: CameraZoomViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = cameraZoomState(progress, p);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-camera-zoom relative overflow-hidden", className)}
      style={{ aspectRatio }}
    >
      <div
        className="absolute inset-0 origin-top-left"
        style={{
          transform: `translate(${s.x * 100}%, ${s.y * 100}%) scale(${s.scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
