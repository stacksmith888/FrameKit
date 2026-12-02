import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { deviceFrameState, type PhoneFrameProps } from "../core/device.js";
import { FkImage } from "./media.js";

export type PhoneFrameViewProps = PhoneFrameProps & {
  /** Screen content, drawn over `screenshot` when both are given (e.g. an AnimatedCursor). */
  children?: ReactNode;
  /** Phone width in pixels; everything else scales with it. Default `300`. */
  width?: number;
  /** Extra classes for the phone. */
  className?: string;
};

/** Draws one frame of the PhoneFrame: phone enters, screen fades in, then optional scroll. */
export function PhoneFrameView({
  progress,
  ref,
  children,
  width = 300,
  className,
  ...p
}: PhoneFrameViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = deviceFrameState(progress, p);
  return (
    <div
      ref={ref}
      className={cx(
        "fk-phone-frame shrink-0 rounded-[2.6em] bg-[#0b0b0c] p-[0.55em] shadow-[0_1.5em_3em_-1em_rgb(0_0_0/0.45)] ring-1 ring-white/10",
        className,
      )}
      style={{
        width,
        fontSize: width / 20,
        aspectRatio: "9 / 19.5",
        opacity: s.frame.opacity,
        transform: `translateY(${s.frame.y}em) scale(${s.frame.scale})`,
      }}
    >
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.1em] bg-fk-background">
        <div
          className="absolute top-[0.55em] left-1/2 z-10 h-[1.55em] w-[32%] -translate-x-1/2 rounded-full bg-black"
          aria-hidden="true"
        />
        <div
          className="flex h-[2.7em] shrink-0 items-center justify-between px-[1.6em] pt-[0.3em] text-[0.8em] font-semibold"
          style={{ opacity: s.chrome.opacity }}
          aria-hidden="true"
        >
          <span>{p.time ?? "9:41"}</span>
          <span className="flex items-center gap-[0.3em]">
            <svg viewBox="0 0 18 12" className="h-[0.75em]" fill="currentColor">
              <rect x="0" y="8" width="3" height="4" rx="1" />
              <rect x="5" y="5" width="3" height="7" rx="1" />
              <rect x="10" y="2" width="3" height="10" rx="1" />
              <rect x="15" y="0" width="3" height="12" rx="1" />
            </svg>
            <svg viewBox="0 0 26 12" className="h-[0.75em]" fill="none" stroke="currentColor">
              <rect x="0.5" y="0.5" width="22" height="11" rx="3" />
              <rect x="2.5" y="2.5" width="15" height="7" rx="1.5" fill="currentColor" />
              <rect x="24" y="4" width="1.5" height="4" rx="0.75" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className="relative min-h-0 flex-1" style={{ opacity: s.content.opacity }}>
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
    </div>
  );
}
