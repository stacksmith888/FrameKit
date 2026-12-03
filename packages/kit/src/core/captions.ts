import { resolveColor, type ColorValue } from "./color.js";
import { clamp01 } from "./math.js";

/** One timed word, as speech-to-text tools give them (Whisper word timestamps). */
export type CaptionWord = {
  word: string;
  startMs: number;
  endMs: number;
};

export type CaptionsProps = {
  /** The timed words, in order. Times are milliseconds from the start of the clip. */
  words: CaptionWord[];
  /** Longest line, in characters. Lines break between words, never inside one. Default `28`. */
  maxCharsPerLine?: number;
  /** Lines shown at once; a new page starts when they are full. Default `2`. */
  maxLines?: number;
  /** A silence this long (ms) also starts a new page. Default `1200`. */
  pageBreakMs?: number;
  /** How long a page stays after its last word ends, if nothing follows sooner (ms). Default `700`. */
  holdMs?: number;
  /**
   * `"word"`: whole words, the one being spoken highlighted. `"char"`: each word types itself
   * out letter by letter while it is spoken, with a caret after the last letter typed (a
   * typewriter). Default `"word"`.
   */
  mode?: "word" | "char";
  /** How the word being spoken stands out. Default `"pill"`. */
  activeStyle?: "pill" | "color" | "scale";
  /** How the words not spoken yet look: shown, dimmed or hidden until spoken. Default `"dim"`. */
  upcoming?: "show" | "dim" | "hide";
  /** Color of the active word (its pill with `"pill"`). Default `"primary"`. */
  activeColor?: ColorValue;
  /** Show the text in capitals. Default `false`. */
  uppercase?: boolean;
  /** Length the progress spans, in ms. Default: `captionsLengthMs(words)`, the end of the last word plus `holdMs`. */
  lengthMs?: number;
};

/** A line of a page: indices into `words`. */
export type CaptionLine = number[];
export type CaptionPage = { lines: CaptionLine[]; startMs: number; endMs: number };

const FADE_MS = 120;
/** The active word's pop takes this long. */
const POP_MS = 140;

/** Accepts Whisper-style `{ text, startMs, endMs }` captions too (the leading space is trimmed). */
export function toCaptionWords(
  captions: Array<{ text: string; startMs: number; endMs: number }>,
): CaptionWord[] {
  return captions
    .map((c) => ({ word: c.text.trim(), startMs: c.startMs, endMs: c.endMs }))
    .filter((w) => w.word.length > 0);
}

/** Default length of a captions clip: the end of the last word plus `holdMs`. */
export function captionsLengthMs(words: CaptionWord[], holdMs = 700): number {
  const last = words.reduce((m, w) => Math.max(m, w.endMs), 0);
  return last + holdMs;
}

/**
 * Splits words into lines of at most `maxChars` characters and lines into pages of at most
 * `maxLines`. Words are never split: a word longer than a line gets a line of its own. A
 * silence of `pageBreakMs` or more also starts a new page.
 */
export function captionPages(
  words: CaptionWord[],
  maxChars = 28,
  maxLines = 2,
  pageBreakMs = 1200,
  holdMs = 700,
): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let lines: CaptionLine[] = [];
  let line: CaptionLine = [];
  let lineLength = 0;
  const flushPage = () => {
    if (line.length) lines.push(line);
    if (lines.length) {
      const first = words[lines[0]![0]!]!;
      const lastLine = lines[lines.length - 1]!;
      const last = words[lastLine[lastLine.length - 1]!]!;
      pages.push({ lines, startMs: first.startMs, endMs: last.endMs });
    }
    lines = [];
    line = [];
    lineLength = 0;
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (prev && w.startMs - prev.endMs >= pageBreakMs) flushPage();
    const length = w.word.length;
    const fits = line.length === 0 || lineLength + 1 + length <= maxChars;
    if (!fits) {
      lines.push(line);
      line = [];
      lineLength = 0;
      if (lines.length >= Math.max(1, maxLines)) flushPage();
    }
    lineLength += (line.length ? 1 : 0) + length;
    line.push(i);
  });
  flushPage();
  // A page stays until the next one starts, or `holdMs` after its last word.
  return pages.map((p, k) => {
    const next = pages[k + 1];
    return { ...p, endMs: next ? Math.min(next.startMs, p.endMs + holdMs) : p.endMs + holdMs };
  });
}

export type CaptionWordState = {
  text: string;
  /** "past" (spoken), "active" (being spoken) or "upcoming". */
  status: "past" | "active" | "upcoming";
  opacity: number;
  /** 0..1 pop of the active word (scale and pill). */
  pop: number;
  /** Characters of `text` shown: all of them in `"word"` mode, the typed ones in `"char"` mode. */
  typed: number;
  /** The caret follows this word (`"char"` mode only). */
  caret: boolean;
};

export type CaptionsState = {
  /** Time in ms the frame shows. */
  timeMs: number;
  /** Lines of the page on screen; empty between pages. */
  lines: CaptionWordState[][];
  pageOpacity: number;
  activeColor: string;
  /** Caret opacity in `"char"` mode: on while typing, blinking twice a second in pauses. */
  caretOpacity: number;
  /** The whole transcript, for the accessible label. */
  description: string;
};

/** How many of a word's `length` characters are typed at `time`: none before it is spoken, all after. */
function typedLength(length: number, w: CaptionWord, time: number): number {
  if (time < w.startMs) return 0;
  const t = Math.min(1, (time - w.startMs) / Math.max(1, w.endMs - w.startMs));
  return Math.min(length, Math.max(1, Math.ceil(t * length)));
}

/** Pure state of word-by-word captions at a progress through the clip. */
export function captionsState(progress: number, p: CaptionsProps): CaptionsState {
  const words = p.words ?? [];
  const hold = p.holdMs ?? 700;
  const duration = p.lengthMs ?? captionsLengthMs(words, hold);
  const time = clamp01(progress) * duration;
  const pages = captionPages(words, p.maxCharsPerLine, p.maxLines, p.pageBreakMs, hold);
  // The page on screen: the last one that has started (the first one before any word).
  let index = -1;
  for (let k = 0; k < pages.length; k++) if (pages[k]!.startMs <= time) index = k;
  const page = pages[Math.max(0, index)];
  // The last page stays to the end, so the final frame shows the last words spoken.
  const isLast = index === pages.length - 1;
  const visible = page && (isLast || time < page.endMs);
  const fadeIn = index < 0 ? 0 : clamp01((time - page!.startMs) / FADE_MS + 1);
  const fadeOut = !page ? 0 : isLast ? 1 : clamp01((page.endMs - time) / FADE_MS);
  const upcoming = p.upcoming ?? "dim";
  const char = p.mode === "char";
  const transform = (s: string) => (p.uppercase ? s.toUpperCase() : s);
  const onPage = page && visible ? page.lines.flat() : [];
  // The caret sits after the last word that has started.
  const caretAt = char ? onPage.filter((i) => time >= words[i]!.startMs).at(-1) : undefined;

  const lines =
    page && visible
      ? page.lines.map((line) =>
          line.map((i) => {
            const w = words[i]!;
            const next = words[i + 1];
            // Active from its start until the next word starts (no flicker in short gaps),
            // or until its own end for the last word.
            const until = next && next.startMs > w.startMs ? next.startMs : w.endMs;
            const status: CaptionWordState["status"] =
              time < w.startMs ? "upcoming" : time < until ? "active" : "past";
            const opacity =
              char || status !== "upcoming"
                ? 1
                : upcoming === "hide"
                  ? 0
                  : upcoming === "dim"
                    ? 0.45
                    : 1;
            const pop = status === "active" ? clamp01((time - w.startMs) / POP_MS) : 0;
            const text = transform(w.word);
            return {
              text,
              status,
              opacity,
              pop,
              typed: char ? typedLength(text.length, w, time) : text.length,
              caret: i === caretAt,
            };
          }),
        )
      : [];

  return {
    timeMs: time,
    lines,
    pageOpacity: index < 0 ? 0 : Math.min(fadeIn, fadeOut),
    activeColor: resolveColor(p.activeColor, "primary"),
    caretOpacity: !char
      ? 0
      : onPage.some((i) => time >= words[i]!.startMs && time < words[i]!.endMs) ||
          Math.floor(time / 500) % 2 === 0
        ? 1
        : 0,
    description: words.length ? words.map((w) => w.word).join(" ") : "Captions",
  };
}
