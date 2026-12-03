import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { socialPostCardState, type SocialPostCardProps } from "../core/socialPostCard.js";
import { FkImage } from "./media.js";

export type SocialPostCardViewProps = SocialPostCardProps & {
  /** Accessible description. Default: author, post and likes. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the width and font size here. */
  className?: string;
};

const TOKEN_CLASS = {
  text: "",
  tag: "text-fk-primary",
  mention: "text-fk-primary",
  link: "text-fk-primary underline decoration-[0.06em] underline-offset-[0.15em]",
} as const;

function Icon({ d, fill }: { d: string; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[1.15em] w-[1.15em]"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

// Generic outline icons (no platform's marks).
const REPLY = "M4 5h16v11H9l-5 4z";
const REPOST = "M7 7h11l-3-3M17 17H6l3 3M18 7v5M6 17v-5";
const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

/**
 * Draws one frame of SocialPostCard: a generic social media post (no platform's branding) that
 * rises in, reveals its text, ticks up its counts and pops the like.
 */
export function SocialPostCardView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: SocialPostCardViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = socialPostCardState(progress, p);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-social-post-card flex flex-col gap-[0.8em] rounded-fk border border-fk-border bg-fk-surface p-[1.1em] shadow-[0_1.2em_2.5em_-1em_rgb(0_0_0/0.35)]",
        className,
      )}
      style={{
        opacity: s.card.opacity,
        transform: `translateY(${s.card.y}em) scale(${s.card.scale})`,
      }}
    >
      <div className="flex items-center gap-[0.7em]">
        {p.avatar ? (
          <FkImage
            src={p.avatar}
            alt=""
            className="h-[2.6em] w-[2.6em] rounded-full object-cover"
          />
        ) : (
          <span className="flex h-[2.6em] w-[2.6em] items-center justify-center rounded-full bg-fk-primary font-bold text-fk-primary-foreground">
            {s.initials}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="flex items-center gap-[0.3em] font-bold">
            <span className="truncate">{p.author}</span>
            {p.verified && (
              <svg
                viewBox="0 0 24 24"
                className="h-[1em] w-[1em] shrink-0 text-fk-primary"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path
                  d="M7.5 12.5l3 3 6-6.5"
                  fill="none"
                  stroke="var(--fk-primary-foreground)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
          <span className="truncate text-[0.85em] text-fk-muted">
            {[p.handle, p.time].filter(Boolean).join(" · ")}
          </span>
        </span>
      </div>
      <p className="m-0 text-[1.05em] leading-snug whitespace-pre-wrap">
        {s.tokens.map((t, i) => (
          <span key={i} className={TOKEN_CLASS[t.kind]} style={{ opacity: t.opacity }}>
            {t.text}
          </span>
        ))}
      </p>
      {p.image && (
        <FkImage
          src={p.image}
          alt=""
          className="aspect-[16/9] w-full rounded-[0.8em] border border-fk-border object-cover"
          style={{ opacity: s.imageOpacity }}
        />
      )}
      <div
        className="flex items-center gap-[1.6em] text-[0.9em] text-fk-muted tabular-nums"
        style={{ opacity: s.stats.opacity }}
      >
        {p.replies !== undefined && (
          <span className="flex items-center gap-[0.35em]">
            <Icon d={REPLY} />
            {s.stats.replies}
          </span>
        )}
        {p.reposts !== undefined && (
          <span className="flex items-center gap-[0.35em]">
            <Icon d={REPOST} />
            {s.stats.reposts}
          </span>
        )}
        {p.likes !== undefined && (
          <span
            className="flex items-center gap-[0.35em]"
            style={{ color: s.like.fill ? "var(--fk-negative)" : undefined }}
          >
            <span className="inline-flex" style={{ transform: `scale(${s.like.scale})` }}>
              <Icon d={HEART} fill={s.like.fill > 0} />
            </span>
            {s.stats.likes}
          </span>
        )}
      </div>
    </div>
  );
}
