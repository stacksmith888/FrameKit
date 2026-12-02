import type { Ref } from "react";
import { lowerThirdState, type LowerThirdProps } from "../core/brand.js";
import { cx } from "../core/cx.js";

export type LowerThirdViewProps = LowerThirdProps & {
  /** Extra classes for the root. Sizes are in em: set the font size here to scale it. */
  className?: string;
};

/** Draws one frame of the LowerThird: accent bar, panel wipe, then name and role. */
export function LowerThirdView({
  progress,
  ref,
  className,
  ...p
}: LowerThirdViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = lowerThirdState(progress, p);
  const right = p.align === "right";
  const dir = right ? -1 : 1;
  const hidden = `${(1 - s.panel) * 100}%`;
  return (
    <div
      ref={ref}
      className={cx(
        "fk-lower-third inline-flex items-stretch gap-[0.4em]",
        right ? "flex-row-reverse text-right" : "flex-row text-left",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="w-[0.3em] shrink-0 origin-bottom rounded-full bg-fk-primary"
        style={{ transform: `scaleY(${s.bar})` }}
      />
      <div
        className="flex flex-col gap-[0.1em] rounded-[0.4em] bg-fk-surface px-[1em] py-[0.55em]"
        style={{ clipPath: right ? `inset(0 0 0 ${hidden})` : `inset(0 ${hidden} 0 0)` }}
      >
        <span
          className="text-[1.4em] leading-tight font-bold whitespace-nowrap"
          style={{ opacity: s.name.opacity, transform: `translateX(${s.name.x * dir}em)` }}
        >
          {p.name}
        </span>
        {p.role && (
          <span
            className="text-[0.95em] whitespace-nowrap text-fk-muted"
            style={{ opacity: s.role.opacity, transform: `translateX(${s.role.x * dir}em)` }}
          >
            {p.role}
          </span>
        )}
      </div>
    </div>
  );
}
