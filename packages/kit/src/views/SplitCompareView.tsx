import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { splitCompareState, type SplitCompareOptions } from "../core/splitCompare.js";

export type SplitCompareViewProps = SplitCompareOptions & {
  /** Content on the left of the divider. Stretched over `after`. */
  before: ReactNode;
  /** Content on the right of the divider. It sets the size of the box. */
  after: ReactNode;
  /** Label of the left side. Default `"Before"`; empty string hides it. */
  beforeLabel?: string;
  /** Label of the right side. Default `"After"`; empty string hides it. */
  afterLabel?: string;
  /** Extra classes for the root. */
  className?: string;
};

const LABEL =
  "absolute top-[0.75em] rounded-full bg-black/60 px-[0.7em] py-[0.2em] text-[0.8em] font-semibold text-white";

/** Draws one frame of SplitCompare: a divider sweeps across to compare before and after. */
export function SplitCompareView({
  progress,
  ref,
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  className,
  ...p
}: SplitCompareViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = splitCompareState(progress, p);
  const pos = s.position * 100;
  return (
    <div ref={ref} className={cx("fk-split-compare relative overflow-hidden", className)}>
      <div className="h-full">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>
      {beforeLabel && (
        <span className={cx(LABEL, "left-[0.75em]")} style={{ opacity: s.beforeLabel }}>
          {beforeLabel}
        </span>
      )}
      {afterLabel && (
        <span className={cx(LABEL, "right-[0.75em]")} style={{ opacity: s.afterLabel }}>
          {afterLabel}
        </span>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 w-[0.2em] -translate-x-1/2 bg-white shadow-[0_0_0.75em_rgb(0_0_0/0.4)]"
        style={{ left: `${pos}%`, opacity: s.handle }}
      >
        <span className="absolute top-1/2 left-1/2 flex h-[2.4em] w-[2.4em] -translate-1/2 items-center justify-center rounded-full bg-white text-[#111] shadow-[0_0.25em_0.75em_rgb(0_0_0/0.3)]">
          <svg
            viewBox="0 0 24 24"
            className="h-[1.2em] w-[1.2em]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 6 3 12l6 6 M15 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </div>
  );
}
