import { useId, type Ref } from "react";
import { cx } from "../core/cx.js";
import { SPARK_SIZE, sparklineState, type SparklineProps } from "../core/sparkline.js";

export type SparklineViewProps = SparklineProps & {
  /** Width, any CSS length or pixels. Default `"8em"`. */
  width?: number | string;
  /** Height, any CSS length or pixels. Default `"2.5em"`. */
  height?: number | string;
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;

/** Draws one frame of the Sparkline: a small trend line with no axes, drawn left to right. */
export function SparklineView({
  progress,
  ref,
  width,
  height,
  ariaLabel,
  className,
  ...p
}: SparklineViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = sparklineState(progress, p);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const showArea = p.showArea ?? true;
  const dot = (m: { x: number; y: number; opacity: number }, size: number, key: string) => (
    <span
      key={key}
      className="absolute rounded-full"
      style={{
        left: pct(m.x),
        top: pct(m.y),
        width: `${size}em`,
        height: `${size}em`,
        background: s.color,
        boxShadow: "0 0 0 0.12em var(--fk-background)",
        opacity: m.opacity,
        transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * m.opacity})`,
      }}
    />
  );

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-sparkline relative inline-block align-middle", className)}
      style={{ width: width ?? "8em", height: height ?? "2.5em" }}
    >
      <svg
        className="absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${SPARK_SIZE} ${SPARK_SIZE}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={`${uid}-clip`}>
            <rect
              x={-50}
              y={-SPARK_SIZE}
              width={s.reveal * SPARK_SIZE + 50}
              height={SPARK_SIZE * 3}
            />
          </clipPath>
          {showArea && (
            <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: s.color, stopOpacity: 0.28 }} />
              <stop offset="100%" style={{ stopColor: s.color, stopOpacity: 0 }} />
            </linearGradient>
          )}
        </defs>
        <g clipPath={`url(#${uid}-clip)`}>
          {showArea && <path d={s.area} fill={`url(#${uid}-fill)`} />}
          <path
            d={s.line}
            fill="none"
            style={{ stroke: s.color }}
            strokeWidth={p.strokeWidth ?? 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      {p.showMinMax && [dot(s.min, 0.3, "min"), dot(s.max, 0.3, "max")]}
      {(p.showEndDot ?? true) && dot(s.end, 0.45, "end")}
    </div>
  );
}
