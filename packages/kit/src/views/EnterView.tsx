import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { enterState, entranceStyle, type EnterProps } from "../core/enter.js";

export type EnterViewProps = EnterProps & {
  /** Content to animate in. Anything: text, images, other FrameKit components. */
  children?: ReactNode;
  /** Extra classes for the wrapper div. */
  className?: string;
};

/** Draws one frame of the Enter wrapper: fades, slides, zooms or un-blurs its children in. */
export function EnterView({
  progress,
  ref,
  children,
  className,
  ...p
}: EnterViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      className={cx("fk-enter", className)}
      style={entranceStyle(enterState(progress, p))}
    >
      {children}
    </div>
  );
}
