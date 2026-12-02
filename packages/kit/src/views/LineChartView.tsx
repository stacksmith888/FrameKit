import { useId, type Ref } from "react";
import { cx } from "../core/cx.js";
import { lineChartState, PLOT_SIZE, type LineChartProps } from "../core/lineChart.js";

export type LineChartViewProps = LineChartProps & {
  /** Chart height, any CSS length or pixels. Default `240`. */
  height?: number | string;
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale all labels. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;

/**
 * Draws one frame of the LineChart. Lines are revealed left to right by a clip rectangle;
 * dots pop in as the line reaches them.
 */
export function LineChartView({
  progress,
  ref,
  height,
  ariaLabel,
  className,
  ...p
}: LineChartViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = lineChartState(progress, p);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const showGrid = p.showGrid ?? true;
  const showDots = p.showDots ?? true;
  const showEnd = p.showEndValue ?? true;
  const showLegend = (p.showLegend ?? true) && s.series.length > 1;
  const strokeWidth = p.strokeWidth ?? 3;

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-line-chart flex w-full flex-col", className)}
      style={{ height: height ?? 240 }}
    >
      {showLegend && (
        <div
          className="flex flex-wrap gap-x-[1.25em] gap-y-[0.25em] pb-[0.75em] text-[0.8em] text-fk-muted"
          style={{ opacity: s.legendOpacity }}
        >
          {s.series.map((ser, i) => (
            <span key={i} className="inline-flex items-center gap-[0.4em]">
              <span
                className="inline-block h-[0.3em] w-[1em] rounded-full"
                style={{ background: ser.color }}
              />
              {ser.name}
            </span>
          ))}
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        {showGrid && (
          <div className="relative w-[3.25em] shrink-0" style={{ opacity: s.grid.opacity }}>
            {s.grid.lines.map((line, i) => (
              <div
                key={i}
                className="absolute right-[0.75em] text-[0.75em] whitespace-nowrap text-fk-muted tabular-nums"
                style={{ bottom: pct(line.position), transform: "translateY(50%)" }}
              >
                {line.label}
              </div>
            ))}
          </div>
        )}
        <div className="relative min-w-0 flex-1">
          {showGrid &&
            s.grid.lines.map((line, i) => (
              <div
                key={i}
                className="absolute inset-x-0 border-t border-fk-border"
                style={{ bottom: pct(line.position), opacity: s.grid.opacity }}
              />
            ))}
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${PLOT_SIZE} ${PLOT_SIZE}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {s.series.map((ser, i) => (
                <clipPath key={i} id={`${uid}-clip-${i}`}>
                  <rect
                    x={-50}
                    y={-PLOT_SIZE}
                    width={ser.reveal * PLOT_SIZE + 50}
                    height={PLOT_SIZE * 3}
                  />
                </clipPath>
              ))}
              {s.showArea &&
                s.series.map((ser, i) => (
                  <linearGradient key={i} id={`${uid}-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style={{ stopColor: ser.color, stopOpacity: 0.28 }} />
                    <stop offset="100%" style={{ stopColor: ser.color, stopOpacity: 0 }} />
                  </linearGradient>
                ))}
            </defs>
            {s.series.map((ser, i) => (
              <g key={i} clipPath={`url(#${uid}-clip-${i})`}>
                {s.showArea && <path d={ser.area} fill={`url(#${uid}-fill-${i})`} />}
                <path
                  d={ser.line}
                  fill="none"
                  style={{ stroke: ser.color }}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            ))}
          </svg>
          {showDots &&
            s.series.map((ser, si) =>
              ser.points.map((pt, i) => (
                <div
                  key={`${si}-${i}`}
                  className="absolute h-[0.6em] w-[0.6em] rounded-full"
                  style={{
                    left: pct(pt.x),
                    top: pct(pt.y),
                    background: ser.color,
                    boxShadow: "0 0 0 0.15em var(--fk-background)",
                    opacity: pt.opacity,
                    transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * pt.opacity})`,
                  }}
                />
              )),
            )}
          {showEnd &&
            s.series.map((ser, i) => (
              <div
                key={i}
                className="absolute rounded-[0.35em] px-[0.4em] py-[0.1em] text-[0.8em] font-semibold whitespace-nowrap tabular-nums"
                style={{
                  left: pct(ser.end.x),
                  top: pct(ser.end.y),
                  opacity: ser.end.opacity,
                  color: "var(--fk-primary-foreground)",
                  background: ser.color,
                  transform: "translate(-100%, calc(-100% - 0.6em))",
                }}
              >
                {ser.end.text}
              </div>
            ))}
        </div>
      </div>
      {s.xLabels.length > 0 && (
        <div className={cx("relative h-[1.75em] shrink-0", showGrid && "ml-[3.25em]")}>
          {s.xLabels.map((l, i) => (
            <div
              key={i}
              className="absolute top-[0.5em] text-[0.75em] whitespace-nowrap text-fk-muted"
              style={{ left: pct(l.x), opacity: l.opacity, transform: "translateX(-50%)" }}
            >
              {l.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
