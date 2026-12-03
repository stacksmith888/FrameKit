import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { spotlightMaskState, type SpotlightMaskProps } from "../core/spotlightMask.js";

export type SpotlightMaskViewProps = SpotlightMaskProps & {
  /** The content to light up, e.g. a screenshot. It fills the frame. */
  children?: ReactNode;
  /** Accessible description. Default: the spots' labels. */
  ariaLabel?: string;
  /** Aspect ratio of the frame (CSS). Default `"16 / 10"`. */
  aspectRatio?: string;
  /** Softness of the light's edge, in em. Default `0.8`. */
  feather?: number;
  /** Extra classes for the frame. Set its width here; the font size scales the label. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;

/**
 * Draws one frame of SpotlightMask: everything but one area dims, and the light moves from spot
 * to spot with a caption for each.
 */
export function SpotlightMaskView({
  progress,
  ref,
  children,
  ariaLabel,
  aspectRatio = "16 / 10",
  feather = 0.8,
  className,
  ...p
}: SpotlightMaskViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = spotlightMaskState(progress, p);
  const h = s.hole;
  const radius = s.shape === "circle" ? "50%" : s.shape === "rect" ? "0" : "0.8em";
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-spotlight-mask relative overflow-hidden", className)}
      style={{ aspectRatio }}
    >
      <div className="absolute inset-0">{children}</div>
      {/* The light is a hole whose huge shadow is the dim layer. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: pct(h.x),
          top: pct(h.y),
          width: pct(h.width),
          height: pct(h.height),
          borderRadius: radius,
          boxShadow: `0 0 ${feather}em 300vmax rgb(0 0 0 / ${s.dim})`,
        }}
      />
      {s.label && s.label.opacity > 0 && (
        <div
          className="absolute flex justify-center"
          style={{
            left: pct(h.x),
            width: pct(h.width),
            ...(s.label.below
              ? { top: `calc(${pct(h.y + h.height)} + 0.7em)` }
              : { bottom: `calc(${pct(1 - h.y)} + 0.7em)` }),
            opacity: s.label.opacity,
          }}
        >
          <span className="rounded-[0.6em] bg-fk-primary px-[0.8em] py-[0.35em] font-semibold whitespace-nowrap text-fk-primary-foreground shadow-lg">
            {s.label.text}
          </span>
        </div>
      )}
    </div>
  );
}
