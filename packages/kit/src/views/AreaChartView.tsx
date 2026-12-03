import { useId, type Ref } from "react";
import { AREA_PLOT_SIZE, areaChartState, type AreaChartProps } from "../core/areaChart.js";
import { cx } from "../core/cx.js";

export type AreaChartViewProps = AreaChartProps & {
  /** Chart height, any CSS length or pixels. Default `240`. */
  height?: number | string;
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale all labels. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;
const P = AREA_PLOT_SIZE;

/**
 * Draws one frame of the AreaChart. With `reveal: "rise"` the areas grow up from the baseline,
 * one series after another; with `"draw"` a clip rectangle reveals them left to right.
 */
export function AreaChartView({
  progress,
  ref,
  height,
  ariaLabel,
  className,
  ...p
}: AreaChartViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = areaChartState(progress, p);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const showGrid = p.showGrid ?? true;
  const showLine = p.showLine ?? true;
  const showEnd = p.showEndValue ?? true;
  const showLegend = (p.showLegend ?? true) && s.series.length > 1;
  const strokeWidth = p.strokeWidth ?? 2.5;

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-area-chart flex w-full flex-col", className)}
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
                className="inline-block h-[0.75em] w-[0.75em] rounded-[0.2em]"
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
            viewBox={`0 0 ${P} ${P}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {s.series.map((ser, i) => (
                <clipPath key={`c${i}`} id={`${uid}-clip-${i}`}>
                  <rect x={-50} y={-P} width={ser.clip * P + 50} height={P * 3} />
                </clipPath>
              ))}
              {s.series.map((ser, i) => (
                <linearGradient key={`g${i}`} id={`${uid}-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" style={{ stopColor: ser.color, stopOpacity: s.fill.top }} />
                  <stop
                    offset="100%"
                    style={{ stopColor: ser.color, stopOpacity: s.fill.bottom }}
                  />
                </linearGradient>
              ))}
            </defs>
            {s.series.map((ser, i) => (
              <g key={i} clipPath={`url(#${uid}-clip-${i})`}>
                <path d={ser.area} fill={`url(#${uid}-fill-${i})`} />
                {showLine && (
                  <path
                    d={ser.line}
                    fill="none"
                    style={{ stroke: ser.color }}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                )}
              </g>
            ))}
          </svg>
          {showEnd &&
            s.ends.map((end, i) => (
              <div
                key={i}
                className="absolute rounded-[0.35em] px-[0.4em] py-[0.1em] text-[0.8em] font-semibold whitespace-nowrap tabular-nums"
                style={{
                  left: pct(end.x),
                  top: pct(end.y),
                  opacity: end.opacity,
                  color: "var(--fk-primary-foreground)",
                  background: end.color,
                  transform: "translate(-100%, calc(-100% - 0.4em))",
                }}
              >
                {end.text}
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
