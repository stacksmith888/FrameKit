import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { notificationStackState, type NotificationStackProps } from "../core/notificationStack.js";

export type NotificationStackViewProps = NotificationStackProps & {
  /** Accessible description. Default: every notification. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the width and font size here. */
  className?: string;
};

/** Height of one card slot, in em (card plus gap). */
const SLOT = 5.1;
/** How far tucked-away cards peek out below the visible ones, in em. */
const PEEK = 0.7;

/**
 * Draws one frame of NotificationStack: notification cards arrive one by one, pushing older ones
 * down; past `visible`, they tuck behind as a stack.
 */
export function NotificationStackView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: NotificationStackViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = notificationStackState(progress, p);
  const visible = Math.max(1, Math.round(p.visible ?? 3));
  const bottom = p.from === "bottom";
  const offset = (slot: number) => {
    const shown = Math.min(slot, visible - 1);
    const extra = Math.max(0, slot - (visible - 1));
    return shown * SLOT + extra * PEEK;
  };
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-notification-stack relative", className)}
      style={{ height: `${(visible - 1) * SLOT + 4.4 + PEEK * 2}em` }}
    >
      {s.cards.map((c, i) => {
        const y = offset(c.slot) + c.enterY;
        return (
          <div
            key={i}
            className="absolute inset-x-0 flex h-[4.4em] items-center gap-[0.8em] rounded-[1.1em] border border-fk-border bg-fk-surface px-[0.9em] shadow-[0_0.6em_1.4em_-0.6em_rgb(0_0_0/0.35)]"
            style={{
              [bottom ? "bottom" : "top"]: 0,
              transform: `translateY(${bottom ? -y : y}em) scale(${c.scale})`,
              opacity: c.opacity,
              zIndex: 100 - Math.round(c.slot * 10),
            }}
          >
            <span className="flex h-[2.4em] w-[2.4em] shrink-0 items-center justify-center rounded-[0.6em] bg-fk-primary text-[1em] font-bold text-fk-primary-foreground">
              {c.icon ?? Array.from(c.app ?? c.title)[0]?.toUpperCase()}
            </span>
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="flex items-baseline justify-between gap-[0.5em] text-[0.75em] text-fk-muted">
                <span className="truncate uppercase tracking-[0.06em]">{c.app}</span>
                {c.time && <span className="shrink-0">{c.time}</span>}
              </span>
              <span className="truncate font-semibold">{c.title}</span>
              {c.body && <span className="truncate text-[0.85em] text-fk-muted">{c.body}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
