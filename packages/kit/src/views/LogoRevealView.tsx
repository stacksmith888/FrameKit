import type { ReactNode, Ref } from "react";
import { logoRevealState, type LogoRevealProps } from "../core/brand.js";
import { cx } from "../core/cx.js";
import { FkImage } from "./media.js";
import { WordRevealView } from "./WordRevealView.js";

export type LogoRevealViewProps = LogoRevealProps & {
  /** The mark as React content (e.g. an inline SVG). Takes precedence over `logo`. */
  children?: ReactNode;
  /** Extra classes for the root. Sizes are in em: set the font size here to scale it. */
  className?: string;
};

/** Draws one frame of the LogoReveal: mark pops in with a ring burst, then name and tagline. */
export function LogoRevealView({
  progress,
  ref,
  children,
  className,
  ...p
}: LogoRevealViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = logoRevealState(progress, p);
  const stacked = (p.layout ?? "stacked") === "stacked";
  const mark =
    children ??
    (p.logo ? (
      <FkImage src={p.logo} alt={p.name ?? "Logo"} className="h-[3.5em] w-auto" />
    ) : (
      <span className="flex h-[3.5em] w-[3.5em] items-center justify-center rounded-[0.9em] bg-fk-primary text-[1em] font-bold text-fk-primary-foreground">
        <span className="text-[1.6em]">{(p.name ?? "F").slice(0, 1).toUpperCase()}</span>
      </span>
    ));
  return (
    <div
      ref={ref}
      className={cx(
        "fk-logo-reveal flex items-center",
        stacked ? "flex-col gap-[0.9em] text-center" : "flex-row gap-[0.9em] text-left",
        className,
      )}
    >
      <div className="relative flex shrink-0 items-center justify-center">
        {(p.burst ?? true) && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 aspect-square w-[160%] rounded-full border-[0.18em] border-fk-primary"
            style={{
              opacity: s.burst.opacity,
              transform: `translate(-50%, -50%) scale(${s.burst.scale})`,
            }}
          />
        )}
        <div
          className="relative"
          style={{
            opacity: s.mark.opacity,
            transform: `scale(${s.mark.scale}) rotate(${s.mark.rotate}deg)`,
          }}
        >
          {mark}
        </div>
      </div>
      {(p.name || p.tagline) && (
        <div className={cx("flex flex-col gap-[0.35em]", stacked ? "items-center" : "items-start")}>
          {p.name && (
            <WordRevealView
              as="div"
              by="letter"
              overlap={0.75}
              progress={s.nameProgress}
              text={p.name}
              className="text-[2.2em] leading-none font-bold tracking-tight"
            />
          )}
          {p.tagline && (
            <div
              className="text-[0.95em] text-fk-muted"
              style={{ opacity: s.tagline.opacity, transform: `translateY(${s.tagline.y}em)` }}
            >
              {p.tagline}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
