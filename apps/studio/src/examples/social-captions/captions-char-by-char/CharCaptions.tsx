// Captions that type themselves out character by character, in time with the transcript: each
// word's letters appear across the time it is spoken, with a caret after the last one. Lines
// and pages are laid out like the kit's Captions (captionPages from @framekit/kit/core).
// Built for this example: a candidate for a `mode="char"` option on the kit's Captions.
import { captionPages, type CaptionWord } from "@framekit/kit/core";
import { useCurrentFrame, useVideoConfig } from "remotion";

/** How many of a word's characters are typed at `ms`: none before it's spoken, all after. */
export function typedLength(w: CaptionWord, ms: number): number {
  if (ms < w.startMs) return 0;
  const t = Math.min(1, (ms - w.startMs) / Math.max(1, w.endMs - w.startMs));
  return Math.max(1, Math.ceil(t * w.word.length));
}

export function CharCaptions({
  words,
  maxCharsPerLine = 22,
  maxLines = 3,
  className,
}: {
  words: CaptionWord[];
  maxCharsPerLine?: number;
  maxLines?: number;
  className?: string;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pages = captionPages(words, maxCharsPerLine, maxLines);
  const page = pages.find((p) => ms >= p.startMs && ms < p.endMs);
  if (!page) return null;
  // The caret blinks (twice a second) only while nothing is being typed.
  const typing = page.lines.flat().some((i) => ms >= words[i]!.startMs && ms < words[i]!.endMs);
  const caretOn = typing || Math.floor(ms / 500) % 2 === 0;
  const spoken = page.lines.flat().filter((i) => ms >= words[i]!.startMs);
  const lastSpoken = spoken.at(-1);
  return (
    <div
      className={className}
      aria-label={page.lines
        .flat()
        .map((i) => words[i]!.word)
        .join(" ")}
    >
      {page.lines.map((line, l) => (
        <div key={l} aria-hidden="true">
          {line.map((i, k) => {
            const w = words[i]!;
            const shown = typedLength(w, ms);
            const active = ms >= w.startMs && ms < w.endMs;
            const caret = i === lastSpoken;
            return (
              <span key={i}>
                {k > 0 && " "}
                <span className={active ? "text-fk-primary" : undefined}>
                  {w.word.slice(0, shown)}
                </span>
                {caret && (
                  <span
                    className="ml-[0.04em] inline-block h-[0.95em] w-[0.08em] translate-y-[0.12em] bg-fk-primary"
                    style={{ opacity: caretOn ? 1 : 0 }}
                  />
                )}
                {/* The rest of the word, invisible, so lines don't reflow while it types. */}
                <span className="invisible">{w.word.slice(shown)}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
