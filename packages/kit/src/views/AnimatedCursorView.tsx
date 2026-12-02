import type { Ref } from "react";
import { resolveColor } from "../core/color.js";
import { cx } from "../core/cx.js";
import { animatedCursorState, type AnimatedCursorProps } from "../core/cursor.js";

export type AnimatedCursorViewProps = AnimatedCursorProps & {
  /** Extra classes for the overlay. */
  className?: string;
};

/**
 * Draws one frame of the AnimatedCursor. It is an absolutely positioned overlay: place it
 * inside a `relative` box (e.g. a BrowserFrame's children). Waypoints are in percent of that box.
 */
export function AnimatedCursorView({
  progress,
  ref,
  className,
  ...p
}: AnimatedCursorViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = animatedCursorState(progress, p);
  const size = p.size ?? 28;
  const color = resolveColor(p.color, "accent");
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cx("fk-animated-cursor pointer-events-none absolute inset-0 z-20", className)}
    >
      {s.ripples.map((r, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${r.x}%`,
            top: `${r.y}%`,
            width: size * 2.4,
            height: size * 2.4,
            border: `${Math.max(2, size / 10)}px solid ${color}`,
            background: `color-mix(in srgb, ${color} 18%, transparent)`,
            opacity: r.opacity,
            transform: `translate(-50%, -50%) scale(${r.radius})`,
          }}
        />
      ))}
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className="absolute"
        style={{
          left: `${s.x}%`,
          top: `${s.y}%`,
          opacity: s.opacity,
          transform: `translate(-${size * 0.18}px, -${size * 0.1}px) scale(${s.scale})`,
          transformOrigin: "18% 10%",
          filter: "drop-shadow(0 2px 3px rgb(0 0 0 / 0.35))",
        }}
      >
        <path
          d="M4.5 2.5 L4.5 19 L9 14.8 L12.2 21.5 L15 20.2 L11.9 13.6 L18 13.6 Z"
          fill="#111"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
