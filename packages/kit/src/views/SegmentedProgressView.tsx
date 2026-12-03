import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { segmentedProgressState, type SegmentedProgressProps } from "../core/segmentedProgress.js";

export type SegmentedProgressViewProps = SegmentedProgressProps & {
  /** Accessible description. Default: "Progress: part 2 of 4." */
  ariaLabel?: string;
  /** Extra classes for the root element. It fills its container's width; set a width here. */
  className?: string;
};

/** Draws one frame of the SegmentedProgress: a row of bars that fill one after another. */
export function SegmentedProgressView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: SegmentedProgressViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = segmentedProgressState(progress, p);
  const radius = (p.rounded ?? true) ? 9999 : 0;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-segmented-progress flex w-full", className)}
      style={{ gap: p.gap ?? 10 }}
    >
      {s.segments.map((seg, i) => (
        <div
          key={i}
          className="overflow-hidden"
          style={{
            flex: `${seg.width} 1 0%`,
            height: p.thickness ?? 8,
            borderRadius: radius,
            background: s.trackColor,
          }}
        >
          <div
            className="h-full"
            style={{ width: `${seg.fill * 100}%`, borderRadius: radius, background: s.color }}
          />
        </div>
      ))}
    </div>
  );
}
