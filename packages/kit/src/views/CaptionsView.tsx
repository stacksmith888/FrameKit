import type { Ref } from "react";
import { captionsState, type CaptionsProps } from "../core/captions.js";
import { cx } from "../core/cx.js";

export type CaptionsViewProps = CaptionsProps & {
  /** Accessible description. Default: the whole transcript. */
  ariaLabel?: string;
  /** Put the page on a dark translucent box, for captions over busy video. Default `false`. */
  boxed?: boolean;
  /** Extra classes for the root element. Set the font size here. */
  className?: string;
};

/**
 * Draws one frame of Captions: the current page of up to `maxLines` lines, the word being
 * spoken highlighted. Lines break between words only. Centered; size it with the font size.
 */
export function CaptionsView({
  progress,
  ref,
  ariaLabel,
  boxed = false,
  className,
  ...p
}: CaptionsViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = captionsState(progress, p);
  const style = p.activeStyle ?? "pill";
  const lineCount = Math.max(1, p.maxLines ?? 2);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-captions flex flex-col items-center text-center", className)}
      // Reserve the page height so the layout does not jump between pages.
      style={{ minHeight: `${lineCount * 1.35 + (boxed ? 0.7 : 0)}em` }}
    >
      <div
        className={cx(
          "flex flex-col items-center gap-[0.08em] leading-[1.25] font-bold tracking-tight",
          boxed && "rounded-[0.35em] bg-black/60 px-[0.5em] py-[0.35em] text-white",
        )}
        style={{
          opacity: s.pageOpacity,
          textShadow: boxed ? undefined : "0 0.04em 0.18em rgb(0 0 0 / 0.35)",
        }}
      >
        {s.lines.map((line, li) => (
          <div key={li} className="whitespace-nowrap">
            {line.map((w, wi) => {
              const active = w.status === "active";
              const scale = style === "scale" && active ? 1 + 0.12 * w.pop : 1;
              return (
                <span key={wi}>
                  {wi > 0 && " "}
                  <span
                    className="relative -mx-[0.04em] inline-block rounded-[0.22em] px-[0.1em]"
                    style={{
                      opacity: w.opacity,
                      color:
                        active && style === "pill"
                          ? "var(--fk-primary-foreground)"
                          : active
                            ? s.activeColor
                            : undefined,
                      background:
                        active && style === "pill"
                          ? `color-mix(in srgb, ${s.activeColor} ${Math.round(100 * Math.min(1, 0.4 + w.pop))}%, transparent)`
                          : undefined,
                      transform: scale !== 1 ? `scale(${scale})` : undefined,
                    }}
                  >
                    {w.text}
                  </span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
