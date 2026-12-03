import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { gradientBackdropState, type GradientBackdropProps } from "../core/gradientBackdrop.js";

export type GradientBackdropViewProps = GradientBackdropProps & {
  /** Content shown on top of the backdrop. */
  children?: ReactNode;
  /**
   * Extra classes for the root element: size and place it here, e.g. `"absolute inset-0"` to
   * fill a scene, or `"relative h-96"` for a box whose content is positioned.
   */
  className?: string;
};

/**
 * Draws one frame of the GradientBackdrop: soft color fields over a base color, drifting in
 * slow circles. The backdrop is the element's own background, so its content sits on top.
 */
export function GradientBackdropView({
  progress,
  ref,
  children,
  className,
  ...p
}: GradientBackdropViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = gradientBackdropState(progress, p);
  return (
    <div
      ref={ref}
      className={cx("fk-gradient-backdrop", className)}
      style={{ background: s.background }}
    >
      {children}
    </div>
  );
}
