import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { titleCardState, type TitleCardProps } from "../core/titleCard.js";
import { WordRevealView } from "./WordRevealView.js";

export type TitleCardViewProps = TitleCardProps & {
  /** Extra classes for the root element. Sizes are in em: set the font size here to scale the card. */
  className?: string;
};

/** Draws one frame of the TitleCard: eyebrow, title words, subtitle and accent rule. */
export function TitleCardView({
  progress,
  ref,
  className,
  ...p
}: TitleCardViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = titleCardState(progress, p);
  const center = (p.align ?? "center") === "center";
  return (
    <div
      ref={ref}
      className={cx(
        "fk-title-card flex flex-col gap-[0.6em]",
        center ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {p.eyebrow && (
        <div
          className="text-[0.8em] font-semibold tracking-[0.14em] text-fk-primary uppercase"
          style={{ opacity: s.eyebrow.opacity, transform: `translateY(${s.eyebrow.y}em)` }}
        >
          {p.eyebrow}
        </div>
      )}
      <WordRevealView
        as="h2"
        progress={s.titleProgress}
        text={p.title}
        effect={p.effect ?? "rise"}
        className="m-0 text-[2.75em] leading-[1.08] font-bold tracking-tight text-balance"
      />
      {(p.showRule ?? true) && (
        <div
          className={cx(
            "h-[0.22em] w-[3em] rounded-full bg-fk-primary",
            center ? "origin-center" : "origin-left",
          )}
          style={{ transform: `scaleX(${s.rule.scale})` }}
        />
      )}
      {p.subtitle && (
        <p
          className="m-0 max-w-[34em] text-[1.15em] leading-snug text-pretty text-fk-muted"
          style={{ opacity: s.subtitle.opacity, transform: `translateY(${s.subtitle.y}em)` }}
        >
          {p.subtitle}
        </p>
      )}
    </div>
  );
}
