import type { Ref } from "react";
import { tint } from "../core/color.js";
import { cx } from "../core/cx.js";
import { toastPopState, type ToastPopProps, type ToastVariant } from "../core/toast.js";

export type ToastPopViewProps = ToastPopProps & {
  /** Show a bar that empties while the toast is visible. Default `false`. */
  showTimer?: boolean;
  /** Extra classes for the toast. Sizes are in em: set the font size here to scale it. */
  className?: string;
};

const VARIANTS: Record<ToastVariant, { color: string; icon: string }> = {
  success: { color: "var(--fk-positive)", icon: "M5 10.5 8.5 14 15 7" },
  info: { color: "var(--fk-accent)", icon: "M10 9v5 M10 6.2v.1" },
  warning: { color: "var(--fk-chart-4)", icon: "M10 5.5v5 M10 13.6v.1" },
  error: { color: "var(--fk-negative)", icon: "M7 7l6 6 M13 7l-6 6" },
};

/** Draws one frame of the ToastPop notification. */
export function ToastPopView({
  progress,
  ref,
  showTimer = false,
  className,
  ...p
}: ToastPopViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = toastPopState(progress, p);
  const v = VARIANTS[p.variant ?? "success"];
  return (
    <div
      ref={ref}
      role="status"
      className={cx(
        "fk-toast-pop relative flex max-w-full min-w-[18em] items-start gap-[0.75em] overflow-hidden rounded-fk border border-fk-border bg-fk-surface p-[1em] shadow-[0_1em_2.5em_-1em_rgb(0_0_0/0.35)]",
        className,
      )}
      style={{
        opacity: s.opacity,
        transform: `translate(${s.x}em, ${s.y}em) scale(${s.scale})`,
      }}
    >
      <span
        className="flex h-[1.8em] w-[1.8em] shrink-0 items-center justify-center rounded-full"
        style={{ background: tint(v.color, 16), color: v.color }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 20 20"
          className="h-[1.1em] w-[1.1em]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={v.icon} />
        </svg>
      </span>
      <span className="flex min-w-0 flex-col gap-[0.15em] leading-snug">
        <span className="font-semibold">{p.title}</span>
        {p.description && <span className="text-[0.875em] text-fk-muted">{p.description}</span>}
      </span>
      {showTimer && (
        <span
          className="absolute bottom-0 left-0 h-[0.18em]"
          style={{ width: `${s.timer * 100}%`, background: v.color }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
