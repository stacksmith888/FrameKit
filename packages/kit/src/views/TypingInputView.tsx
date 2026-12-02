import type { Ref } from "react";
import { tint } from "../core/color.js";
import { cx } from "../core/cx.js";
import { typingInputState, type TypingInputProps } from "../core/typingInput.js";

export type TypingInputViewProps = TypingInputProps & {
  /** Extra classes for the root. Sizes are in em: set the font size here to scale it. */
  className?: string;
};

const ICONS = {
  search:
    "M9 3a6 6 0 1 0 3.7 10.7l3.3 3.3 1.4-1.4-3.3-3.3A6 6 0 0 0 9 3Zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z",
  mail: "M3 5h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm.6 2v.3L10 11l6.4-3.7V7L10 10.7 3.6 7Z",
  sparkle: "M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2Z",
} as const;

/**
 * Draws one frame of the TypingInput mock: the field appears, focuses, text is typed, and the
 * button (if any) is pressed. It is a picture of an input, not a real form control.
 */
export function TypingInputView({
  progress,
  ref,
  className,
  ...p
}: TypingInputViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = typingInputState(progress, p);
  const icon = p.icon && p.icon !== "none" ? ICONS[p.icon] : null;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={`${p.label ?? "Text field"}: ${p.text}`}
      className={cx("fk-typing-input flex flex-col gap-[0.5em]", className)}
      style={{ opacity: s.field.opacity, transform: `translateY(${s.field.y}em)` }}
    >
      {p.label && <div className="text-[0.85em] font-medium">{p.label}</div>}
      <div className="flex items-center gap-[0.6em]" aria-hidden="true">
        <div
          className="flex min-w-0 flex-1 items-center gap-[0.6em] rounded-[0.6em] border bg-fk-background px-[0.9em] py-[0.7em]"
          style={{
            borderColor: `color-mix(in srgb, var(--fk-primary) ${Math.round(s.focus * 100)}%, var(--fk-border))`,
            boxShadow: `0 0 0 ${0.22 * s.focus}em ${tint("var(--fk-primary)", 25)}`,
          }}
        >
          {icon && (
            <svg
              viewBox="0 0 20 20"
              className="h-[1.1em] w-[1.1em] shrink-0 text-fk-muted"
              fill="currentColor"
            >
              <path d={icon} />
            </svg>
          )}
          <span className="relative min-w-0 flex-1 overflow-hidden whitespace-pre">
            <span>{s.typed}</span>
            <span
              className="-mr-[0.08em] inline-block h-[1.1em] w-[0.08em] translate-y-[0.18em] bg-fk-primary"
              style={{ opacity: s.caretOpacity }}
            />
            {s.showPlaceholder && p.placeholder ? (
              <span className="text-fk-muted">{p.placeholder}</span>
            ) : (
              <span className="invisible">{s.rest}</span>
            )}
          </span>
        </div>
        {p.buttonLabel && (
          <span
            className="shrink-0 rounded-[0.6em] bg-fk-primary px-[1.1em] py-[0.7em] font-semibold whitespace-nowrap text-fk-primary-foreground"
            style={{
              transform: `scale(${s.button.scale})`,
              boxShadow: `0 0 0 ${0.25 * s.button.pressed}em ${tint("var(--fk-primary)", 30)}`,
            }}
          >
            {p.buttonLabel}
          </span>
        )}
      </div>
    </div>
  );
}
