import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { tickerMarqueeState, type TickerMarqueeProps } from "../core/tickerMarquee.js";

export type TickerMarqueeViewProps = TickerMarqueeProps & {
  /** Accessible description. Default: every item, in order. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here; it takes the full width. */
  className?: string;
};

const ARROWS = { up: "▲", down: "▼", flat: "■" } as const;
const CHANGE_COLORS = {
  up: "var(--fk-positive)",
  down: "var(--fk-negative)",
  flat: "var(--fk-muted)",
} as const;

/**
 * Draws one frame of TickerMarquee: a strip of items scrolling past, looping seamlessly, with
 * an optional fixed tag at the start.
 */
export function TickerMarqueeView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: TickerMarqueeViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = tickerMarqueeState(progress, p);
  const fade = p.fadeEdges ?? true;
  const list = (copy: number) =>
    s.items.map((it, i) => (
      <span key={`${copy}-${i}`} className="inline-flex shrink-0 items-center">
        <span className="inline-flex items-baseline gap-[0.4em] px-[0.9em]">
          <span className="font-semibold">{it.text}</span>
          {it.value && <span className="text-fk-muted tabular-nums">{it.value}</span>}
          {it.changeText && it.direction && (
            <span
              className="text-[0.85em] font-semibold tabular-nums"
              style={{ color: CHANGE_COLORS[it.direction] }}
            >
              <span className="mr-[0.2em] text-[0.7em]">{ARROWS[it.direction]}</span>
              {it.changeText}
            </span>
          )}
        </span>
        {s.separator && <span className="text-fk-muted opacity-60">{s.separator}</span>}
      </span>
    ));
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-ticker-marquee flex w-full items-center overflow-hidden border-y border-fk-border bg-fk-surface",
        className,
      )}
      style={{ opacity: s.opacity }}
    >
      {p.label && (
        <span className="z-10 shrink-0 self-stretch bg-fk-primary px-[0.8em] py-[0.5em] font-bold tracking-[0.08em] text-fk-primary-foreground uppercase">
          {p.label}
        </span>
      )}
      <div
        className="relative min-w-0 flex-1 overflow-hidden py-[0.5em]"
        style={
          fade
            ? {
                maskImage: "linear-gradient(90deg, transparent, black 6%, black 94%, transparent)",
              }
            : undefined
        }
      >
        <div
          className="flex w-max whitespace-nowrap"
          style={{ transform: `translateX(${s.offsetPercent}%)` }}
        >
          {Array.from({ length: s.copies }, (_, c) => list(c))}
        </div>
      </div>
    </div>
  );
}
