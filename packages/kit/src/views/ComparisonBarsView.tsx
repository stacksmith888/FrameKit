import type { Ref } from "react";
import { tint } from "../core/color.js";
import {
  comparisonBarsState,
  type ComparisonBar,
  type ComparisonBarsProps,
} from "../core/comparisonBars.js";
import { cx } from "../core/cx.js";

export type ComparisonBarsViewProps = ComparisonBarsProps & {
  /** Accessible description. Default: generated from the items. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale everything. */
  className?: string;
};

const TONE = {
  positive: "var(--fk-positive)",
  negative: "var(--fk-negative)",
  neutral: "var(--fk-muted)",
} as const;

function Bar({ bar, showValue }: { bar: ComparisonBar; showValue: boolean }) {
  return (
    <div className="flex h-[1.1em] items-center">
      <div
        className="h-full rounded-r-[0.3em]"
        style={{ width: `${bar.size * 85}%`, background: bar.color }}
      />
      {showValue && (
        <span
          className="pl-[0.5em] text-[0.8em] font-semibold whitespace-nowrap tabular-nums"
          style={{ opacity: bar.opacity }}
        >
          {bar.text}
        </span>
      )}
    </div>
  );
}

/** Draws one frame of ComparisonBars: each row's "before" bar grows, then its "after" bar. */
export function ComparisonBarsView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: ComparisonBarsViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = comparisonBarsState(progress, p);
  const showValues = p.showValues ?? true;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-comparison-bars flex w-full flex-col gap-[1.1em]", className)}
    >
      <div
        className="flex gap-[1.25em] text-[0.8em] text-fk-muted"
        style={{ opacity: s.legend.opacity }}
      >
        <span className="inline-flex items-center gap-[0.4em]">
          <span
            className="inline-block h-[0.7em] w-[0.7em] rounded-[0.2em]"
            style={{ background: s.legend.beforeColor }}
          />
          {s.legend.before}
        </span>
        <span className="inline-flex items-center gap-[0.4em]">
          <span
            className="inline-block h-[0.7em] w-[0.7em] rounded-[0.2em]"
            style={{ background: s.legend.afterColor }}
          />
          {s.legend.after}
        </span>
      </div>
      {s.rows.map((row, i) => (
        <div key={i} className="flex flex-col gap-[0.35em]">
          <div className="flex items-center justify-between gap-[1em]">
            <span
              className="truncate text-[0.9em] font-medium"
              style={{ opacity: row.labelOpacity }}
            >
              {row.label}
            </span>
            {row.change && (
              <span
                className="rounded-full px-[0.55em] py-[0.1em] text-[0.75em] font-semibold whitespace-nowrap tabular-nums"
                style={{
                  opacity: row.change.opacity,
                  color: TONE[row.change.tone],
                  background: tint(TONE[row.change.tone], 14),
                }}
              >
                {row.change.text}
              </span>
            )}
          </div>
          <Bar bar={row.before} showValue={showValues} />
          <Bar bar={row.after} showValue={showValues} />
        </div>
      ))}
    </div>
  );
}
