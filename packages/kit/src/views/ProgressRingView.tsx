import type { Ref } from "react";
import { resolveColor } from "../core/color.js";
import { cx } from "../core/cx.js";
import { progressRingState, type ProgressRingProps } from "../core/progressRing.js";

export type ProgressRingViewProps = ProgressRingProps & {
  /** Accessible description. Default: generated from the value or segments. */
  ariaLabel?: string;
  /** Extra classes for the root element. */
  className?: string;
};

/** Draws one frame of the ProgressRing (single value) or Donut (segments). */
export function ProgressRingView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: ProgressRingViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = progressRingState(progress, p);
  const size = p.size ?? 160;
  const thickness = p.thickness ?? size / 10;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const center = size / 2;
  const rounded = s.mode === "ring" && (p.rounded ?? true);
  const showValue = p.showValue ?? true;
  const showLegend = s.mode === "donut" && (p.showLegend ?? true);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-progress-ring inline-flex items-center gap-[1.5em]", className)}
    >
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle
            cx={center}
            cy={center}
            r={r}
            fill="none"
            style={{ stroke: resolveColor(p.trackColor, "border") }}
            strokeWidth={thickness}
          />
          {s.arcs.map((arc, i) => (
            <circle
              key={i}
              cx={center}
              cy={center}
              r={r}
              fill="none"
              style={{ stroke: arc.color }}
              strokeWidth={thickness}
              strokeLinecap={rounded ? "round" : "butt"}
              strokeDasharray={`${arc.length * c} ${c}`}
              strokeDashoffset={-arc.start * c}
              transform={`rotate(-90 ${center} ${center})`}
              opacity={arc.length > 0.0005 ? 1 : 0}
            />
          ))}
        </svg>
        {showValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
            <span
              className="font-bold tracking-tight tabular-nums"
              style={{ fontSize: size * 0.2 }}
              aria-hidden="true"
            >
              {s.centerText}
            </span>
            {p.label && (
              <span className="text-fk-muted" style={{ fontSize: Math.max(10, size * 0.085) }}>
                {p.label}
              </span>
            )}
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="m-0 flex list-none flex-col gap-[0.45em] p-0 text-[0.9em]">
          {s.arcs.map((arc, i) => (
            <li key={i} className="flex items-center gap-[0.5em]" style={{ opacity: arc.opacity }}>
              <span
                className="inline-block h-[0.7em] w-[0.7em] rounded-[0.2em]"
                style={{ background: arc.color }}
              />
              <span className="text-fk-muted">{arc.label}</span>
              <span className="ml-auto pl-[0.75em] font-semibold tabular-nums">
                {arc.valueText}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
