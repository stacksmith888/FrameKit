import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { dataNoteState, type DataNoteProps } from "../core/dataNote.js";

export type DataNoteViewProps = DataNoteProps & {
  /** Extra classes for the root element: set the font size and position here. */
  className?: string;
};

/**
 * Draws one frame of the DataNote: a small pill that says where numbers come from, or that
 * they are made up ("Sample data"). Sized with the font size.
 */
export function DataNoteView({
  progress,
  ref,
  className,
  ...p
}: DataNoteViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = dataNoteState(progress, p);
  return (
    <div
      ref={ref}
      role="note"
      className={cx(
        "fk-data-note inline-flex items-center gap-[0.45em] rounded-full border border-fk-border bg-fk-surface px-[0.9em] py-[0.38em] leading-tight font-medium whitespace-nowrap text-fk-muted",
        className,
      )}
      style={{ opacity: s.opacity, transform: s.y ? `translateY(${s.y}em)` : undefined }}
    >
      {(p.showDot ?? true) && (
        <span
          className="inline-block h-[0.46em] w-[0.46em] shrink-0 rounded-full"
          style={{ background: s.color }}
          aria-hidden="true"
        />
      )}
      {s.text}
    </div>
  );
}
