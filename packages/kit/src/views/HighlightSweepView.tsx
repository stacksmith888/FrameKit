import type { CSSProperties, Ref } from "react";
import { cx } from "../core/cx.js";
import { highlightSweepState, type HighlightSweepProps } from "../core/highlightSweep.js";
import type { TextTag } from "./media.js";

export type HighlightSweepViewProps = HighlightSweepProps & {
  /** Element to render. Default `"p"`. */
  as?: TextTag;
  /** Extra classes for the root element. */
  className?: string;
};

/**
 * Draws one frame of HighlightSweep. The paint is a background sized by progress, so it
 * sweeps continuously across line breaks.
 */
export function HighlightSweepView({
  progress,
  ref,
  as: Tag = "p",
  className,
  ...p
}: HighlightSweepViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const s = highlightSweepState(progress, p);
  const marker = (p.variant ?? "marker") === "marker";
  return (
    <Tag
      ref={ref as never /* any HTMLElement; observed only */}
      className={cx("fk-highlight-sweep", className)}
    >
      {s.parts.map((part, i) => {
        if (!part.highlighted) return <span key={i}>{part.text}</span>;
        const style: CSSProperties = {
          backgroundImage: `linear-gradient(${s.paint}, ${s.paint})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `${part.sweep * 100}% ${marker ? "0.9em" : "0.14em"}`,
          backgroundPosition: marker ? "0 55%" : "0 100%",
          backgroundColor: "transparent",
          color: "inherit",
          padding: marker ? "0 0.08em" : undefined,
          margin: marker ? "0 -0.08em" : undefined,
        };
        return (
          <mark key={i} style={style}>
            {part.text}
          </mark>
        );
      })}
    </Tag>
  );
}
