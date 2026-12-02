import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { entranceStyle } from "../core/enter.js";
import { gridRevealState, type GridRevealOptions } from "../core/gridReveal.js";

export type GridRevealViewProps = GridRevealOptions & {
  /** Grid cells, in reading order. */
  items: ReactNode[];
  /** Space between cells, any CSS length. Default `"1em"`. */
  gap?: string;
  /** Extra classes for the grid. */
  className?: string;
};

/** Draws one frame of the GridReveal: cells enter in the chosen pattern. */
export function GridRevealView({
  progress,
  ref,
  items,
  gap = "1em",
  className,
  ...p
}: GridRevealViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const states = gridRevealState(progress, items.length, p);
  return (
    <div
      ref={ref}
      className={cx("fk-grid-reveal grid", className)}
      style={{ gap, gridTemplateColumns: `repeat(${Math.max(1, p.columns ?? 3)}, minmax(0, 1fr))` }}
    >
      {items.map((item, i) => (
        <div key={i} className="min-w-0" style={entranceStyle(states[i]!)}>
          {item}
        </div>
      ))}
    </div>
  );
}
