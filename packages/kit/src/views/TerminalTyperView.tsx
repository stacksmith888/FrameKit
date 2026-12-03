import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { terminalTyperState, type TerminalTyperProps } from "../core/terminalTyper.js";

export type TerminalTyperViewProps = TerminalTyperProps & {
  /** Accessible description. Default: the commands and their output. */
  ariaLabel?: string;
  /** Height of the screen, any CSS length. Older lines scroll off the top. Default `"14em"`. */
  height?: string;
  /** Extra classes for the root element. Set the width and font size here. */
  className?: string;
};

const TONES = {
  default: "var(--fk-foreground)",
  success: "var(--fk-positive)",
  error: "var(--fk-negative)",
  muted: "var(--fk-muted)",
} as const;

/**
 * Draws one frame of TerminalTyper: a terminal window where commands type out after the
 * prompt and their output appears line by line.
 */
export function TerminalTyperView({
  progress,
  ref,
  ariaLabel,
  height = "14em",
  className,
  ...p
}: TerminalTyperViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = terminalTyperState(progress, p);
  const caret = (
    <span className="inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-fk-primary" />
  );
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-terminal-typer overflow-hidden rounded-fk border border-fk-border bg-fk-background font-mono shadow-[0_1.5em_3em_-1.25em_rgb(0_0_0/0.35)]",
        className,
      )}
      style={{ opacity: s.frameOpacity, transform: `translateY(${s.frameY}em)` }}
    >
      {(p.showTitleBar ?? true) && (
        <div className="relative flex items-center border-b border-fk-border bg-fk-surface px-[0.9em] py-[0.5em]">
          <div className="flex gap-[0.4em]" aria-hidden="true">
            {[0, 1, 2].map((d) => (
              <span key={d} className="h-[0.7em] w-[0.7em] rounded-full bg-fk-border" />
            ))}
          </div>
          <span className="absolute inset-x-0 text-center text-[0.8em] text-fk-muted">
            {p.title ?? "Terminal"}
          </span>
        </div>
      )}
      <div
        className="flex flex-col justify-end overflow-hidden px-[1em] py-[0.8em] leading-[1.55]"
        style={{ height }}
      >
        {s.lines.map((l, i) =>
          l.kind === "command" ? (
            <div key={i} className="shrink-0 whitespace-pre-wrap">
              <span className="text-fk-primary">{l.prompt}</span> {l.typed}
              {l.caret && caret}
            </div>
          ) : (
            <div
              key={i}
              className="shrink-0 whitespace-pre-wrap"
              style={{ color: TONES[l.tone], opacity: l.opacity }}
            >
              {l.text}
            </div>
          ),
        )}
        {s.idlePrompt && (
          <div className="shrink-0">
            <span className="text-fk-primary">{p.prompt ?? "$"}</span> {caret}
          </div>
        )}
      </div>
    </div>
  );
}
