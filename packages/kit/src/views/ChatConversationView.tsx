import type { Ref } from "react";
import { chatConversationState, type ChatConversationProps } from "../core/chatConversation.js";
import { cx } from "../core/cx.js";

export type ChatConversationViewProps = ChatConversationProps & {
  /** Accessible description. Default: the whole conversation. */
  ariaLabel?: string;
  /** Height of the message area, any CSS length. Older messages scroll off the top. Default `"18em"`. */
  height?: string;
  /** Extra classes for the root element. Set the width and font size here. */
  className?: string;
};

/**
 * Draws one frame of ChatConversation: a chat window where user messages pop in and the
 * assistant's replies show a typing indicator, then stream in word by word.
 */
export function ChatConversationView({
  progress,
  ref,
  ariaLabel,
  height = "18em",
  className,
  ...p
}: ChatConversationViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = chatConversationState(progress, p);
  const title = p.title ?? "Assistant";
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx(
        "fk-chat-conversation flex flex-col overflow-hidden rounded-fk border border-fk-border bg-fk-surface",
        className,
      )}
      style={{ opacity: s.frameOpacity }}
    >
      {(p.showHeader ?? true) && (
        <div className="flex items-center gap-[0.6em] border-b border-fk-border px-[1em] py-[0.7em]">
          <span className="flex h-[2em] w-[2em] items-center justify-center rounded-full bg-fk-primary text-[0.9em] font-bold text-fk-primary-foreground">
            {Array.from(title)[0]?.toUpperCase()}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-semibold">{title}</span>
            {p.subtitle && <span className="text-[0.75em] text-fk-muted">{p.subtitle}</span>}
          </span>
        </div>
      )}
      {/* Messages stack from the bottom; older ones scroll off the top as new ones arrive. */}
      <div
        className="flex flex-col justify-end gap-[0.6em] overflow-hidden px-[1em] py-[0.9em]"
        style={{ height }}
      >
        {s.messages.map((m, i) =>
          m.opacity <= 0 && !m.typing ? null : (
            <div
              key={i}
              className={cx("flex shrink-0", m.role === "user" ? "justify-end" : "justify-start")}
              style={{ opacity: m.opacity, transform: `translateY(${m.y}em)` }}
            >
              <div
                className={cx(
                  "max-w-[80%] rounded-[1.1em] px-[0.9em] py-[0.55em] leading-snug",
                  m.role === "user"
                    ? "rounded-br-[0.3em] bg-fk-primary text-fk-primary-foreground"
                    : "rounded-bl-[0.3em] bg-fk-background",
                )}
              >
                {m.typing ? (
                  <span className="flex h-[1.35em] items-center gap-[0.3em]" aria-hidden="true">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="h-[0.45em] w-[0.45em] rounded-full bg-fk-muted"
                        style={{
                          opacity:
                            0.35 + 0.65 * Math.max(0, Math.sin(Math.PI * 2 * (m.dots - d / 3))),
                        }}
                      />
                    ))}
                  </span>
                ) : (
                  // The full text holds the bubble's size; the streamed part is drawn over it.
                  <span className="relative block whitespace-pre-wrap">
                    <span className="invisible">{m.fullText}</span>
                    <span className="absolute inset-0">
                      {m.text}
                      {m.caret && (
                        <span className="ml-[0.1em] inline-block h-[1em] w-[0.45em] translate-y-[0.15em] rounded-[0.1em] bg-current opacity-70" />
                      )}
                    </span>
                  </span>
                )}
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
