import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { raceBarChartState, type RaceBarChartProps } from "../core/raceBarChart.js";

export type RaceBarChartViewProps = RaceBarChartProps & {
  /** Accessible description. Default: generated from the final period. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale the chart. */
  className?: string;
};

/** Row height and gap, in em. */
const ROW = 2.1;

/**
 * Draws one frame of the RaceBarChart: the top bars of the current moment, sorted, gliding past
 * each other as their values change, with the period shown large in the corner.
 */
export function RaceBarChartView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: RaceBarChartViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = raceBarChartState(progress, p);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-race-bar-chart relative w-full overflow-hidden", className)}
      style={{ height: `${s.rows * ROW}em` }}
    >
      {(p.showPeriod ?? true) && (
        <div
          className="absolute right-0 bottom-[0.1em] text-[3.2em] leading-none font-bold tracking-tight text-fk-muted tabular-nums"
          style={{ opacity: 0.55 * s.frameOpacity }}
        >
          {s.period}
        </div>
      )}
      {s.bars.map((b) => (
        <div
          key={b.name}
          className="absolute inset-x-0 flex h-[1.6em] items-center gap-[0.6em]"
          style={{ top: 0, transform: `translateY(${b.position * ROW}em)`, opacity: b.opacity }}
        >
          <div className="w-[7em] shrink-0 truncate text-right text-[0.9em] font-medium">
            {b.name}
          </div>
          <div className="relative h-full min-w-0 flex-1">
            <div
              className="absolute inset-y-0 left-0 rounded-r-[0.4em]"
              style={{ width: `${b.width * 82}%`, background: b.color }}
            />
            <div
              className="absolute top-1/2 text-[0.85em] font-semibold whitespace-nowrap tabular-nums"
              style={{ left: `calc(${b.width * 82}% + 0.5em)`, transform: "translateY(-50%)" }}
            >
              {b.text}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
