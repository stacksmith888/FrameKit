import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { funnelChartState, type FunnelChartProps } from "../core/funnelChart.js";

export type FunnelChartViewProps = FunnelChartProps & {
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale the chart. */
  className?: string;
};

/**
 * Draws one frame of the FunnelChart: centered bars that grow in from the top stage down, with
 * each stage's count and the conversion from the stage before.
 */
export function FunnelChartView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: FunnelChartViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = funnelChartState(progress, p);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-funnel-chart flex w-full flex-col gap-[0.35em]", className)}
    >
      {s.stages.map((st, i) => (
        <div key={i} className="flex flex-col gap-[0.35em]" style={{ opacity: st.opacity }}>
          {st.conversion && (
            <div
              className="ml-[9em] flex justify-center text-[0.75em] text-fk-muted"
              style={{ opacity: st.conversion.opacity }}
            >
              <span className="inline-flex items-center gap-[0.35em] rounded-full border border-fk-border bg-fk-surface px-[0.6em] py-[0.1em] font-semibold tabular-nums">
                <svg viewBox="0 0 10 10" className="h-[0.7em] w-[0.7em]" aria-hidden="true">
                  <path d="M5 9 L9.5 2 L0.5 2 Z" fill="currentColor" />
                </svg>
                {st.conversion.text}
              </span>
            </div>
          )}
          <div className="flex h-[2.2em] items-center gap-[1em]">
            <div className="w-[8em] shrink-0 text-right text-[0.9em] font-medium">{st.label}</div>
            <div className="relative flex h-full min-w-0 flex-1 justify-center">
              <div
                className="flex h-full items-center justify-center rounded-[0.45em]"
                style={{ width: `${st.currentWidth * 100}%`, background: st.color }}
              />
              <div
                className="absolute inset-0 flex items-center justify-center text-[0.9em] font-bold tabular-nums"
                style={{
                  color: "var(--fk-foreground)",
                  textShadow: "0 0 0.4em var(--fk-background)",
                }}
              >
                {st.text}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
