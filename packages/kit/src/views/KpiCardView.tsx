import { useId, type Ref } from "react";
import { tint } from "../core/color.js";
import { cx } from "../core/cx.js";
import { kpiCardState, SPARK_H, SPARK_W, type KpiCardProps } from "../core/kpiCard.js";
import { CounterView } from "./CounterView.js";

export type KpiCardViewProps = KpiCardProps & {
  /** Extra classes for the card. Set the font size here to scale the whole card. */
  className?: string;
};

const TONE = {
  positive: "var(--fk-positive)",
  negative: "var(--fk-negative)",
  neutral: "var(--fk-muted)",
} as const;

/** Draws one frame of the KpiCard: card in, value counts up, then the delta badge. */
export function KpiCardView({
  progress,
  ref,
  className,
  ...p
}: KpiCardViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = kpiCardState(progress, p);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tone = s.delta ? TONE[s.delta.tone] : TONE.neutral;

  return (
    <div
      ref={ref}
      className={cx(
        "fk-kpi-card flex min-w-[14em] flex-col gap-[0.5em] rounded-fk border border-fk-border bg-fk-surface p-[1.25em]",
        className,
      )}
      style={{ opacity: s.card.opacity, transform: `translateY(${s.card.y}em)` }}
    >
      <div className="text-[0.875em] font-medium text-fk-muted">{p.label}</div>
      <CounterView
        progress={s.valueProgress}
        from={p.from ?? 0}
        to={p.value}
        format={p.format}
        decimals={p.decimals}
        prefix={p.prefix}
        suffix={p.suffix}
        locale={p.locale}
        easing={p.easing}
        align="start"
        className="text-[2.25em] leading-none font-bold tracking-tight"
      />
      {s.delta && (
        <div
          className="flex items-center gap-[0.5em] text-[0.8em]"
          style={{ opacity: s.delta.opacity, transform: `translateX(${s.delta.x}em)` }}
        >
          <span
            role="img"
            aria-label={s.delta.description}
            className="inline-flex items-center gap-[0.3em] rounded-full px-[0.55em] py-[0.15em] font-semibold tabular-nums"
            style={{ color: tone, background: tint(tone, 14) }}
          >
            <svg viewBox="0 0 10 10" className="h-[0.7em] w-[0.7em]" aria-hidden="true">
              {s.delta.direction === "flat" ? (
                <rect x="1" y="4" width="8" height="2" rx="1" fill="currentColor" />
              ) : (
                <path
                  d={
                    s.delta.direction === "up"
                      ? "M5 1 L9.5 8.5 L0.5 8.5 Z"
                      : "M5 9 L9.5 1.5 L0.5 1.5 Z"
                  }
                  fill="currentColor"
                />
              )}
            </svg>
            <span aria-hidden="true">{s.delta.text}</span>
          </span>
          {p.deltaLabel && <span className="text-fk-muted">{p.deltaLabel}</span>}
        </div>
      )}
      {s.sparkline && (
        <svg
          className="mt-[0.25em] h-[2.5em] w-full overflow-visible"
          viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`${uid}-clip`}>
              <rect
                x={-5}
                y={-SPARK_H}
                width={s.sparkline.reveal * SPARK_W + 5}
                height={SPARK_H * 3}
              />
            </clipPath>
            <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: tone, stopOpacity: 0.25 }} />
              <stop offset="100%" style={{ stopColor: tone, stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${uid}-clip)`}>
            <path d={s.sparkline.area} fill={`url(#${uid}-fill)`} />
            <path
              d={s.sparkline.line}
              fill="none"
              style={{ stroke: tone }}
              strokeWidth={2}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
      )}
    </div>
  );
}
