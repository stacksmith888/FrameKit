import type { Ref } from "react";
import {
  contributionHeatmapState,
  type ContributionHeatmapProps,
} from "../core/contributionHeatmap.js";
import { cx } from "../core/cx.js";

export type ContributionHeatmapViewProps = ContributionHeatmapProps & {
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale the labels. */
  className?: string;
};

/**
 * Draws one frame of the ContributionHeatmap: a calendar grid, one column per week, that fills
 * in day by day while the total counts up. Cells are 1em squares: set the font size to scale it
 * (a year is about 66em wide).
 */
export function ContributionHeatmapView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: ContributionHeatmapViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = contributionHeatmapState(progress, p);
  const showWeekdays = p.showWeekdayLabels ?? true;
  const showMonths = p.showMonthLabels ?? true;
  const showLegend = p.showLegend ?? true;
  const showTotal = p.showTotal ?? true;
  const columns = `repeat(${s.weeks}, 1em)`;
  const rows = "repeat(7, 1em)";

  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-contribution-heatmap inline-flex flex-col gap-[0.6em]", className)}
    >
      {(showTotal || showLegend) && (
        <div
          className="flex items-end justify-between gap-[1em]"
          style={{ opacity: s.frameOpacity }}
        >
          {showTotal ? (
            <div className="text-[1.1em] font-semibold tabular-nums">{s.total.text}</div>
          ) : (
            <span />
          )}
          {showLegend && (
            <div
              className="flex items-center gap-[0.3em] text-[0.75em] text-fk-muted"
              style={{ opacity: s.legendOpacity }}
            >
              <span className="mr-[0.2em]">{p.lessLabel ?? "Less"}</span>
              {s.palette.map((bg, i) => (
                <span
                  key={i}
                  className="inline-block h-[1em] w-[1em] rounded-[0.25em]"
                  style={{ background: bg }}
                />
              ))}
              <span className="ml-[0.2em]">{p.moreLabel ?? "More"}</span>
            </div>
          )}
        </div>
      )}
      {/* One grid, so labels and cells share rows and columns: cells are 1em squares. */}
      <div
        className="grid gap-[0.2em]"
        style={{
          gridTemplateColumns: `${showWeekdays ? "auto " : ""}${columns}`,
          gridTemplateRows: `${showMonths ? "1.1em " : ""}${rows}`,
        }}
      >
        {showMonths &&
          s.months.map((m, i) => (
            <span
              key={`m${i}`}
              className="self-start text-[0.7em] leading-none whitespace-nowrap text-fk-muted"
              style={{
                gridColumnStart: m.week + (showWeekdays ? 2 : 1),
                gridRowStart: 1,
                opacity: s.frameOpacity,
              }}
            >
              {m.text}
            </span>
          ))}
        {showWeekdays &&
          s.weekdays.map((w) => (
            <span
              key={`w${w.row}`}
              className="self-center pr-[0.4em] text-[0.7em] leading-none text-fk-muted"
              style={{
                gridColumnStart: 1,
                gridRowStart: w.row + (showMonths ? 2 : 1),
                opacity: s.frameOpacity,
              }}
            >
              {w.text}
            </span>
          ))}
        {s.cells.map((c) => (
          <span
            key={c.date}
            className="rounded-[22%]"
            style={{
              gridColumnStart: c.week + (showWeekdays ? 2 : 1),
              gridRowStart: c.row + (showMonths ? 2 : 1),
              background: s.palette[c.level],
              opacity: c.opacity,
              transform: `scale(${c.scale})`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
