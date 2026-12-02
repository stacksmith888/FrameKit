import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { initials, quoteCardState, type QuoteCardProps } from "../core/quoteCard.js";
import { FkImage } from "./media.js";
import { WordRevealView } from "./WordRevealView.js";

export type QuoteCardViewProps = QuoteCardProps & {
  /**
   * Optional custom quote body (e.g. a HighlightSweep). Receives the quote's reveal progress.
   * Default: the quote revealed word by word.
   */
  renderQuote?: (progress: number) => ReactNode;
  /** Extra classes for the card. Sizes are in em: set the font size here to scale the card. */
  className?: string;
};

/** Draws one frame of the QuoteCard: card, quote mark, quote words, then the author. */
export function QuoteCardView({
  progress,
  ref,
  className,
  renderQuote,
  ...p
}: QuoteCardViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const s = quoteCardState(progress, p);
  return (
    <figure
      ref={ref}
      className={cx(
        "fk-quote-card m-0 flex max-w-[36em] flex-col gap-[1.1em] rounded-fk border border-fk-border bg-fk-surface p-[1.75em]",
        className,
      )}
      style={{ opacity: s.card.opacity, transform: `scale(${s.card.scale})` }}
    >
      <svg
        viewBox="0 0 32 24"
        className="h-[1.6em] w-[2.1em] text-fk-primary"
        style={{
          opacity: s.mark.opacity,
          transform: `scale(${s.mark.scale})`,
          transformOrigin: "left center",
        }}
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0 24V14.4C0 6.6 4.2 1.8 12 0l1.6 3.4C9.3 4.8 7.3 7.4 7 11h6v13H0Zm18 0V14.4C18 6.6 22.2 1.8 30 0l1.6 3.4c-4.3 1.4-6.3 4-6.6 7.6h6v13H18Z"
        />
      </svg>
      <blockquote className="m-0 text-[1.35em] leading-snug font-medium">
        {renderQuote ? (
          renderQuote(s.quoteProgress)
        ) : (
          <WordRevealView
            as="span"
            progress={s.quoteProgress}
            text={p.quote}
            effect="fade"
            overlap={0.9}
          />
        )}
      </blockquote>
      <figcaption
        className="flex items-center gap-[0.75em]"
        style={{ opacity: s.author.opacity, transform: `translateX(${s.author.x}em)` }}
      >
        {p.avatar ? (
          <FkImage
            src={p.avatar}
            alt=""
            className="h-[2.75em] w-[2.75em] rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-[2.75em] w-[2.75em] items-center justify-center rounded-full bg-fk-primary text-[1em] font-semibold text-fk-primary-foreground"
          >
            {initials(p.name)}
          </span>
        )}
        <span className="flex flex-col leading-tight">
          <span className="font-semibold">{p.name}</span>
          {p.role && <span className="text-[0.85em] text-fk-muted">{p.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
