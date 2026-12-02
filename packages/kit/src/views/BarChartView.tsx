import type { Ref } from "react";
import { barChartState, type BarChartProps } from "../core/barChart.js";
import { cx } from "../core/cx.js";

export type BarChartViewProps = BarChartProps & {
  /** Chart height (vertical orientation), any CSS length or pixels. Default `240`. */
  height?: number | string;
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale all labels. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;

/** Draws one frame of the animated BarChart. Bars grow in one after another. */
export function BarChartView({
  progress,
  ref,
  height,
  ariaLabel,
  className,
  ...p
}: BarChartViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = barChartState(progress, p);
  const showValues = p.showValues ?? true;
  const showLabels = p.showLabels ?? true;
  const showGrid = p.showGrid ?? true;

  if (p.orientation === "horizontal") {
    return (
      <div
        ref={ref}
        role="img"
        aria-label={ariaLabel ?? s.description}
        className={cx("fk-bar-chart flex w-full flex-col justify-center gap-[0.6em]", className)}
        style={height === undefined ? undefined : { height }}
      >
        {s.bars.map((b, i) => (
          <div
            key={i}
            className={cx(
              "grid items-center gap-[0.75em]",
              showLabels ? "grid-cols-[minmax(0,7em)_1fr]" : "grid-cols-1",
            )}
          >
            {showLabels && (
              <div className="truncate text-right text-[0.85em] text-fk-muted">{b.label}</div>
            )}
            <div className="relative h-[1.5em]">
              <div
                className="absolute inset-y-0 rounded-r-[0.3em]"
                style={{ left: pct(b.start), width: pct(b.size), background: b.color }}
              />
              {showValues && (
                <div
                  className="absolute top-1/2 pl-[0.45em] text-[0.85em] font-semibold whitespace-nowrap tabular-nums"
                  style={{
                    left: pct(b.start + b.size),
                    opacity: b.labelOpacity,
                    transform: "translateY(-50%)",
                  }}
                >
                  {b.text}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-bar-chart flex w-full flex-col", className)}
      style={{ height: height ?? 240 }}
    >
      <div className="relative min-h-0 flex-1">
        {showGrid &&
          s.grid.lines.map((line, i) => (
            <div
              key={i}
              className="absolute inset-x-0 border-t border-fk-border"
              style={{ bottom: pct(line.position), opacity: s.grid.opacity }}
            />
          ))}
        <div className="absolute inset-0 flex gap-[3%] px-[1.5%]">
          {s.bars.map((b, i) => (
            <div key={i} className="relative h-full min-w-0 flex-1">
              <div
                className="absolute inset-x-0 rounded-t-[0.3em]"
                style={{ bottom: pct(b.start), height: pct(b.size), background: b.color }}
              />
              {showValues && (
                <div
                  className="absolute inset-x-0 pb-[0.3em] text-center text-[0.85em] font-semibold whitespace-nowrap tabular-nums"
                  style={{ bottom: pct(b.start + b.size), opacity: b.labelOpacity }}
                >
                  {b.text}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {showLabels && (
        <div className="flex gap-[3%] px-[1.5%] pt-[0.6em]" style={{ opacity: s.grid.opacity }}>
          {s.bars.map((b, i) => (
            <div key={i} className="min-w-0 flex-1 truncate text-center text-[0.8em] text-fk-muted">
              {b.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
