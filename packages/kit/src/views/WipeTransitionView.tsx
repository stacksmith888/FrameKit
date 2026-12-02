import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { wipeState, type WipeTransitionOptions } from "../core/wipeTransition.js";

export type WipeTransitionViewProps = WipeTransitionOptions & {
  /** Outgoing content. It sets the size of the transition box. */
  from: ReactNode;
  /** Incoming content, stretched over `from` and revealed by the wipe. */
  to: ReactNode;
  /** Extra classes for the root. */
  className?: string;
};

/** Draws one frame of the WipeTransition from `from` to `to`. */
export function WipeTransitionView({
  progress,
  ref,
  from,
  to,
  className,
  ...p
}: WipeTransitionViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = wipeState(progress, p);
  const x = s.edge.axis === "x";
  return (
    <div ref={ref} className={cx("fk-wipe-transition relative overflow-hidden", className)}>
      <div className="h-full" aria-hidden={s.t >= 1 ? true : undefined}>
        {from}
      </div>
      <div
        className="absolute inset-0"
        style={{ clipPath: s.clipPath }}
        aria-hidden={s.t <= 0 ? true : undefined}
      >
        {to}
      </div>
      {s.edge.opacity > 0 && (
        <div
          aria-hidden="true"
          className={cx(
            "absolute bg-fk-accent",
            x ? "inset-y-0 w-[0.25em]" : "inset-x-0 h-[0.25em]",
          )}
          style={{
            [x ? "left" : "top"]: `${s.edge.position}%`,
            transform: x ? "translateX(-50%)" : "translateY(-50%)",
            boxShadow: "0 0 1.5em 0.25em var(--fk-accent)",
          }}
        />
      )}
    </div>
  );
}
