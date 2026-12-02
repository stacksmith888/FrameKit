import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { wordRevealState, type RevealUnit, type WordRevealProps } from "../core/text.js";
import type { TextTag } from "./media.js";

export type WordRevealViewProps = WordRevealProps & {
  /** Element to render. Default `"p"`. */
  as?: TextTag;
  /** Extra classes for the root element. */
  className?: string;
};

function unitStyle(u: RevealUnit) {
  return {
    opacity: u.opacity,
    transform: u.y ? `translateY(${u.y}em)` : undefined,
    filter: u.blur ? `blur(${u.blur}em)` : undefined,
  };
}

/**
 * Draws one frame of WordReveal. Words wrap like normal text; screen readers get the full
 * sentence once instead of word fragments.
 */
export function WordRevealView({
  progress,
  ref,
  as: Tag = "p",
  className,
  ...p
}: WordRevealViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const { words } = wordRevealState(progress, p);
  return (
    <Tag
      ref={ref as never /* any HTMLElement; observed only */}
      className={cx("fk-word-reveal", className)}
    >
      <span aria-hidden="true">
        {words.map((units, wi) => (
          <span key={wi}>
            {wi > 0 && " "}
            {units.length === 1 ? (
              <span className="inline-block" style={unitStyle(units[0]!)}>
                {units[0]!.text}
              </span>
            ) : (
              <span className="inline-block whitespace-nowrap">
                {units.map((u, ui) => (
                  <span key={ui} className="inline-block" style={unitStyle(u)}>
                    {u.text}
                  </span>
                ))}
              </span>
            )}
          </span>
        ))}
      </span>
      <span className="sr-only">{p.text}</span>
    </Tag>
  );
}
