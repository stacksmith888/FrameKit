import type { CSSProperties, Ref } from "react";
import { codeTyperState, type CodeTyperProps } from "../core/codeTyper.js";
import { cx } from "../core/cx.js";
import type { TokenType } from "../core/highlight.js";

export type CodeTyperViewProps = CodeTyperProps & {
  /** Extra classes for the window. Sizes are in em: set the font size here to scale it. */
  className?: string;
};

/** Token colors come from the theme, so code restyles with every preset. */
const TOKEN_STYLE: Record<TokenType, CSSProperties> = {
  plain: { color: "var(--fk-foreground)" },
  comment: { color: "var(--fk-muted)", fontStyle: "italic" },
  string: { color: "var(--fk-positive)" },
  number: { color: "var(--fk-chart-5)" },
  keyword: { color: "var(--fk-primary)" },
  function: { color: "var(--fk-accent)" },
  type: { color: "var(--fk-chart-4)" },
  tag: { color: "var(--fk-negative)" },
  attr: { color: "var(--fk-chart-4)" },
  property: { color: "var(--fk-accent)" },
  punctuation: { color: "var(--fk-muted)" },
};

function Caret() {
  return (
    <span className="-mr-[0.1em] inline-block h-[1.15em] w-[0.1em] translate-y-[0.2em] bg-fk-primary" />
  );
}

/**
 * Draws one frame of the CodeTyper. Untyped code is laid out invisibly, so the window keeps
 * its final size while typing. Screen readers get the full code.
 */
export function CodeTyperView({
  progress,
  ref,
  className,
  ...p
}: CodeTyperViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = codeTyperState(progress, p);
  const numbers = p.showLineNumbers ?? true;
  return (
    <div
      ref={ref}
      className={cx(
        "fk-code-typer overflow-hidden rounded-fk border border-fk-border bg-fk-surface font-fk-mono",
        className,
      )}
      style={{ opacity: s.panel.opacity, transform: `translateY(${s.panel.y}em)` }}
    >
      {p.filename && (
        <div
          className="flex items-center gap-[0.75em] border-b border-fk-border px-[1em] py-[0.5em] text-[0.8em] text-fk-muted"
          aria-hidden="true"
        >
          <span className="flex gap-[0.4em]">
            <span className="h-[0.65em] w-[0.65em] rounded-full bg-fk-border" />
            <span className="h-[0.65em] w-[0.65em] rounded-full bg-fk-border" />
            <span className="h-[0.65em] w-[0.65em] rounded-full bg-fk-border" />
          </span>
          {p.filename}
        </div>
      )}
      <pre className="m-0 px-[1em] py-[0.9em] text-[0.9em] leading-[1.6]" aria-hidden="true">
        <code>
          {s.lines.map((line, li) => {
            // The caret sits after the last typed token of the caret line.
            let caretAt = -1;
            if (li === s.caretLine) line.forEach((t, ti) => t.typed && (caretAt = ti));
            const reached = li <= s.caretLine;
            return (
              <div key={li} className="flex">
                {numbers && (
                  <span
                    className="w-[2.25em] shrink-0 pr-[1em] text-right text-fk-muted select-none"
                    style={{ opacity: reached ? 0.7 : 0.3 }}
                  >
                    {li + 1}
                  </span>
                )}
                <span className="whitespace-pre">
                  {li === s.caretLine && caretAt === -1 && s.caretOpacity > 0 && <Caret />}
                  {line.map((t, ti) => (
                    <span key={ti} style={TOKEN_STYLE[t.type]}>
                      {t.typed}
                      {ti === caretAt && s.caretOpacity > 0 && <Caret />}
                      {t.rest && <span className="invisible">{t.rest}</span>}
                    </span>
                  ))}
                  {line.length === 0 && " "}
                </span>
              </div>
            );
          })}
        </code>
      </pre>
      <span className="sr-only">{p.code}</span>
    </div>
  );
}
