import type { Ref } from "react";
import { tint } from "../core/color.js";
import { cx } from "../core/cx.js";
import { leaderboardState, type LeaderboardProps } from "../core/leaderboard.js";

export type LeaderboardViewProps = LeaderboardProps & {
  /** Accessible description. Default: generated from the data. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale the board. */
  className?: string;
};

const MOVE = {
  up: { color: "var(--fk-positive)", path: "M5 1 L9.5 8.5 L0.5 8.5 Z" },
  down: { color: "var(--fk-negative)", path: "M5 9 L9.5 1.5 L0.5 1.5 Z" },
  same: { color: "var(--fk-muted)", path: "" },
} as const;

/** Draws one frame of the Leaderboard: ranked rows that slide in while their values count up. */
export function LeaderboardView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: LeaderboardViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = leaderboardState(progress, p);
  const showBars = p.showBars ?? true;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-leaderboard flex w-full flex-col gap-[0.5em]", className)}
    >
      {s.rows.map((r) => (
        <div
          key={r.name}
          className="relative flex items-center gap-[0.9em] overflow-hidden rounded-fk border bg-fk-surface px-[1em] py-[0.6em]"
          style={{
            opacity: r.opacity,
            transform: `translateY(${r.y}em)`,
            borderColor: r.highlighted ? s.color : "var(--fk-border)",
          }}
        >
          {showBars && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0"
              style={{
                width: `${r.bar * 100}%`,
                background: tint(s.color, r.highlighted ? 22 : 10),
              }}
            />
          )}
          <div
            className="relative flex h-[1.9em] w-[1.9em] shrink-0 items-center justify-center rounded-full text-[0.85em] font-bold tabular-nums"
            style={
              r.rank === 1
                ? { background: s.color, color: "var(--fk-primary-foreground)" }
                : { background: "var(--fk-background)", color: "var(--fk-muted)" }
            }
          >
            {r.rank}
          </div>
          <div className="relative flex min-w-0 flex-1 flex-col">
            <div className="truncate font-semibold">{r.name}</div>
            {r.detail && <div className="truncate text-[0.8em] text-fk-muted">{r.detail}</div>}
          </div>
          {r.movement && (
            <div
              className="relative inline-flex items-center gap-[0.25em] text-[0.8em] font-semibold tabular-nums"
              style={{ color: MOVE[r.movement.direction].color, opacity: r.movement.opacity }}
            >
              {r.movement.direction === "same" ? (
                <span aria-hidden="true">–</span>
              ) : (
                <>
                  <svg viewBox="0 0 10 10" className="h-[0.7em] w-[0.7em]" aria-hidden="true">
                    <path d={MOVE[r.movement.direction].path} fill="currentColor" />
                  </svg>
                  {r.movement.places}
                </>
              )}
            </div>
          )}
          <div className="relative min-w-[4em] text-right text-[1.15em] font-bold tabular-nums">
            {r.text}
          </div>
        </div>
      ))}
    </div>
  );
}
