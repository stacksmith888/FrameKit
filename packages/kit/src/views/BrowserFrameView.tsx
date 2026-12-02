import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { deviceFrameState, type BrowserFrameProps } from "../core/device.js";
import { FkImage } from "./media.js";

export type BrowserFrameViewProps = BrowserFrameProps & {
  /** Page content, drawn over `screenshot` when both are given (e.g. an AnimatedCursor). */
  children?: ReactNode;
  /** Aspect ratio of the page area (CSS), or `"auto"` to size to the children. Default `"16 / 10"`. */
  aspectRatio?: string;
  /** Extra classes for the frame. Set its width here (it fills a block parent by default); sizes are in em, so the font size scales the chrome. */
  className?: string;
};

/** Draws one frame of the BrowserFrame: window enters, chrome and page fade in, then optional scroll. */
export function BrowserFrameView({
  progress,
  ref,
  children,
  aspectRatio = "16 / 10",
  className,
  ...p
}: BrowserFrameViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = deviceFrameState(progress, p);
  return (
    <div
      ref={ref}
      className={cx(
        "fk-browser-frame overflow-hidden rounded-fk border border-fk-border bg-fk-surface shadow-[0_1.5em_3em_-1.25em_rgb(0_0_0/0.35)]",
        className,
      )}
      style={{
        opacity: s.frame.opacity,
        transform: `translateY(${s.frame.y}em) scale(${s.frame.scale})`,
      }}
    >
      <div
        className="flex items-center gap-[0.75em] border-b border-fk-border px-[0.9em] py-[0.55em]"
        style={{ opacity: s.chrome.opacity }}
        aria-hidden="true"
      >
        <div className="flex w-[3.4em] shrink-0 gap-[0.4em]">
          <span className="h-[0.7em] w-[0.7em] rounded-full bg-[#ff5f57]" />
          <span className="h-[0.7em] w-[0.7em] rounded-full bg-[#febc2e]" />
          <span className="h-[0.7em] w-[0.7em] rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto flex max-w-[60%] min-w-0 flex-1 items-center justify-center gap-[0.4em] rounded-[0.5em] bg-fk-background px-[0.8em] py-[0.25em] text-[0.8em] text-fk-muted">
          <svg viewBox="0 0 12 14" className="h-[0.85em] w-[0.85em] shrink-0" fill="currentColor">
            <path d="M3 6V4a3 3 0 1 1 6 0v2h.5A1.5 1.5 0 0 1 11 7.5v5A1.5 1.5 0 0 1 9.5 14h-7A1.5 1.5 0 0 1 1 12.5v-5A1.5 1.5 0 0 1 2.5 6H3Zm1.5 0h3V4a1.5 1.5 0 0 0-3 0v2Z" />
          </svg>
          <span className="truncate">{p.url ?? "framekit.dev"}</span>
        </div>
        <div className="w-[3.4em] shrink-0" />
      </div>
      <div
        className="relative overflow-hidden bg-fk-background"
        style={{
          aspectRatio: aspectRatio === "auto" ? undefined : aspectRatio,
          opacity: s.content.opacity,
        }}
      >
        {p.screenshot && (
          <FkImage
            src={p.screenshot}
            alt={p.screenshotAlt ?? ""}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: `50% ${s.scroll * 100}%` }}
          />
        )}
        {children}
      </div>
    </div>
  );
}
