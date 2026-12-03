import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { kineticHeadlineState, type KineticHeadlineProps } from "../core/kineticHeadline.js";
import type { TextTag } from "./media.js";

export type KineticHeadlineViewProps = KineticHeadlineProps & {
  /** Element to render. Default `"h2"`. */
  as?: TextTag;
  /** Accessible description. Default: the headline text. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size and alignment here. */
  className?: string;
};

/**
 * Draws one frame of KineticHeadline: words land one by one with weight, emphasized words in
 * color with an underline that draws in. Lines wrap like normal text.
 */
export function KineticHeadlineView({
  progress,
  ref,
  as: Tag = "h2",
  ariaLabel,
  className,
  ...p
}: KineticHeadlineViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const s = kineticHeadlineState(progress, p);
  const mask = s.effect === "mask";
  return (
    <Tag
      ref={ref as never /* any HTMLElement; observed only */}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-kinetic-headline m-0 leading-[1.08] font-extrabold tracking-tight",
        className,
      )}
    >
      {s.lines.map((line, li) => (
        <span key={li} className="block">
          {line.map((w, wi) => (
            <span key={wi}>
              {wi > 0 && " "}
              <span
                className={cx("relative inline-block", mask && "overflow-hidden align-bottom")}
                // The mask needs room for descenders and the underline.
                style={mask ? { paddingBottom: "0.12em", marginBottom: "-0.12em" } : undefined}
              >
                <span
                  className="relative inline-block"
                  style={{
                    opacity: w.opacity,
                    color: w.emphasized ? s.emphasisColor : undefined,
                    transform:
                      [
                        w.x || w.y
                          ? mask
                            ? `translate(${w.x}em, ${w.y}%)`
                            : `translate(${w.x}em, ${w.y}em)`
                          : "",
                        w.scale !== 1 ? `scale(${w.scale})` : "",
                      ]
                        .filter(Boolean)
                        .join(" ") || undefined,
                  }}
                >
                  {w.text}
                  {w.emphasized && (
                    <span
                      aria-hidden="true"
                      className="absolute right-0 bottom-[0.02em] left-0 h-[0.09em] origin-left rounded-full"
                      style={{ background: s.emphasisColor, transform: `scaleX(${w.underline})` }}
                    />
                  )}
                </span>
              </span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
