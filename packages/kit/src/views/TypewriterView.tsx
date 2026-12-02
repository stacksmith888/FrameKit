import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { typewriterState, type TypewriterProps } from "../core/typewriter.js";
import type { TextTag } from "./media.js";

export type TypewriterViewProps = TypewriterProps & {
  /** Element to render. Default `"p"`. */
  as?: TextTag;
  /** Extra classes for the root element. */
  className?: string;
};

/**
 * Draws one frame of the Typewriter. The untyped rest of the text is laid out invisibly,
 * so the block never reflows while typing. Screen readers get the full text.
 */
export function TypewriterView({
  progress,
  ref,
  as: Tag = "p",
  className,
  ...p
}: TypewriterViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const s = typewriterState(progress, p);
  return (
    <Tag
      ref={ref as never /* any HTMLElement; observed only */}
      className={cx("fk-typewriter whitespace-pre-wrap", className)}
    >
      <span aria-hidden="true">
        <span>{s.typed}</span>
        {s.cursorOpacity > 0 && (
          <span
            className="fk-cursor -mr-[0.08em] inline-block h-[1.05em] w-[0.08em] translate-y-[0.15em] bg-current"
            style={{ opacity: s.cursorOpacity }}
          />
        )}
        <span className="invisible">{s.rest}</span>
      </span>
      <span className="sr-only">{p.text}</span>
    </Tag>
  );
}
