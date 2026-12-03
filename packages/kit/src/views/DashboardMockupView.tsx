import { Children, type ReactNode, type Ref } from "react";
import { cx } from "../core/cx.js";
import { dashboardMockupState, type DashboardMockupProps } from "../core/dashboardMockup.js";

export type DashboardMockupViewProps = DashboardMockupProps & {
  /** The panels: any content, e.g. kit charts. Each fills one cell of the grid. */
  panels?: ReactNode[];
  /** Accessible description. Default: title, metrics and panel titles. */
  ariaLabel?: string;
  /** Aspect ratio of the dashboard (CSS). Default `"16 / 10"`. */
  aspectRatio?: string;
  /** Extra classes for the root element. Set the width and font size here. */
  className?: string;
};

const CHANGE = (c: number) =>
  c > 0 ? "var(--fk-positive)" : c < 0 ? "var(--fk-negative)" : "var(--fk-muted)";

/**
 * Draws one frame of DashboardMockup: a generic app dashboard (sidebar, header, metric tiles)
 * whose panels hold any content you pass, staggering in.
 */
export function DashboardMockupView({
  progress,
  ref,
  panels,
  ariaLabel,
  aspectRatio = "16 / 10",
  className,
  ...p
}: DashboardMockupViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = dashboardMockupState(progress, p);
  const items = Children.toArray(panels ?? []);
  const nav = p.nav ?? [];
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-dashboard-mockup flex overflow-hidden rounded-fk border border-fk-border bg-fk-background shadow-[0_1.5em_3em_-1.25em_rgb(0_0_0/0.35)]",
        className,
      )}
      style={{ aspectRatio, opacity: s.chrome }}
    >
      {nav.length > 0 && (
        <div
          className="flex w-[11em] shrink-0 flex-col gap-[0.3em] border-r border-fk-border bg-fk-surface p-[0.9em]"
          style={{ opacity: s.sidebar.opacity, transform: `translateX(${s.sidebar.x}em)` }}
        >
          <div className="mb-[0.8em] flex items-center gap-[0.5em] font-bold">
            <span className="h-[1.4em] w-[1.4em] rounded-[0.4em] bg-fk-primary" />
            <span className="truncate">{p.title}</span>
          </div>
          {nav.map((n, i) => (
            <div
              key={i}
              className={cx(
                "truncate rounded-[0.5em] px-[0.6em] py-[0.35em] text-[0.85em]",
                i === s.activeNav
                  ? "bg-fk-primary/15 font-semibold text-fk-primary"
                  : "text-fk-muted",
              )}
            >
              {n}
            </div>
          ))}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-[0.9em] p-[1.1em]">
        <div className="flex items-center justify-between">
          <span className="text-[1.15em] font-bold">{nav[s.activeNav] ?? p.title}</span>
          <span className="h-[1.8em] w-[1.8em] rounded-full bg-fk-border" />
        </div>
        {s.metrics.length > 0 && (
          <div
            className="grid gap-[0.7em]"
            style={{ gridTemplateColumns: `repeat(${s.metrics.length}, minmax(0, 1fr))` }}
          >
            {s.metrics.map((m, i) => (
              <div
                key={i}
                className="rounded-[0.8em] border border-fk-border bg-fk-surface px-[0.8em] py-[0.6em]"
                style={{ opacity: m.opacity, transform: `translateY(${m.y}em)` }}
              >
                <div className="truncate text-[0.75em] text-fk-muted">{m.label}</div>
                <div className="flex items-baseline gap-[0.4em]">
                  <span className="text-[1.3em] font-bold tabular-nums">{m.value}</span>
                  {m.changeText && (
                    <span
                      className="text-[0.75em] font-semibold"
                      style={{ color: CHANGE(m.change ?? 0) }}
                    >
                      {m.changeText}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <div
          className="grid min-h-0 flex-1 gap-[0.7em]"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, p.columns ?? 2)}, minmax(0, 1fr))`,
            gridAutoRows: "minmax(0, 1fr)",
          }}
        >
          {items.map((child, i) => {
            const e = s.panel(i, items.length);
            const title = p.panelTitles?.[i];
            return (
              <div
                key={i}
                className="flex min-h-0 min-w-0 flex-col gap-[0.4em] overflow-hidden rounded-[0.8em] border border-fk-border bg-fk-surface p-[0.8em]"
                style={{ opacity: e.opacity, transform: `translateY(${e.y}em) scale(${e.scale})` }}
              >
                {title && (
                  <div className="truncate text-[0.8em] font-semibold text-fk-muted">{title}</div>
                )}
                <div className="min-h-0 flex-1">{child}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
