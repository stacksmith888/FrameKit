import type { Ref } from "react";
import { captionsState, type CaptionsProps } from "../core/captions.js";
import { cx } from "../core/cx.js";

export type CaptionsViewProps = CaptionsProps & {
  /** Accessible description. Default: the whole transcript. */
  ariaLabel?: string;
  /** Put the page on a dark translucent box, for captions over busy video. Default `false`. */
  boxed?: boolean;
  /** Lines centered, or aligned to the start (left in left-to-right text). Default `"center"`. */
  align?: "center" | "start";
  /** Extra classes for the root element. Set the font size here. */
  className?: string;
};

/**
 * Draws one frame of Captions: the current page of up to `maxLines` lines, the word being
 * spoken highlighted (or typed out, with `mode="char"`). Lines break between words only. Size it
 * with the font size.
 */
export function CaptionsView({
  progress,
  ref,
  ariaLabel,
  boxed = false,
  align = "center",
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
      className={cx(
        "fk-captions flex flex-col",
        align === "start" ? "items-start text-start" : "items-center text-center",
        className,
      )}
      // Reserve the page height so the layout does not jump between pages.
      style={{ minHeight: `${lineCount * 1.35 + (boxed ? 0.7 : 0)}em` }}
    >
      <div
        className={cx(
          "flex flex-col gap-[0.08em] leading-[1.25] font-bold tracking-tight",
          align === "start" ? "items-start" : "items-center",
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
                    {w.typed < w.text.length || w.caret ? (
                      <>
                        {w.text.slice(0, w.typed)}
                        {w.caret && (
                          // Zero width, so the line doesn't move as the caret does.
                          <span
                            className="relative inline-block h-[1em] w-0 align-[-0.14em]"
                            aria-hidden="true"
                          >
                            <span
                              className="absolute inset-y-0 left-[0.03em] w-[0.08em]"
                              style={{ background: s.activeColor, opacity: s.caretOpacity }}
                            />
                          </span>
                        )}
                        {/* The letters not typed yet keep their space, so lines don't reflow. */}
                        <span className="invisible">{w.text.slice(w.typed)}</span>
                      </>
                    ) : (
                      w.text
                    )}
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
