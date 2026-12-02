import type { Ref } from "react";
import { counterState, type CounterProps } from "../core/counter.js";
import { cx } from "../core/cx.js";

const ALIGN = {
  start: "justify-items-start",
  center: "justify-items-center",
  end: "justify-items-end",
} as const;

export type CounterViewProps = CounterProps & {
  /** Horizontal alignment of the digits inside the reserved width. Default `"end"`. */
  align?: keyof typeof ALIGN;
  /** Extra classes for the root element. */
  className?: string;
};

/**
 * Draws one frame of the AnimatedCounter. Pure: same `progress` + props = same output.
 * The `from` and `to` values are laid out invisibly in the same grid cell, so the counter's
 * width never jumps while digits change. Screen readers only hear the final value.
 */
export function CounterView({
  progress,
  ref,
  align = "end",
  className,
  ...p
}: CounterViewProps & { progress: number; ref?: Ref<HTMLSpanElement> }) {
  const { text, fromText, finalText } = counterState(progress, p);
  const cell = "col-start-1 row-start-1 whitespace-nowrap";
  return (
    <span ref={ref} className={cx("fk-counter inline-grid tabular-nums", ALIGN[align], className)}>
      <span aria-hidden="true" className={cx(cell, "invisible")}>
        {fromText}
      </span>
      <span aria-hidden="true" className={cx(cell, "invisible")}>
        {finalText}
      </span>
      <span aria-hidden="true" className={cell} data-fk-value="">
        {text}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  );
}
