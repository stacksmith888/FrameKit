import { clamp01, segment } from "./math.js";
import { tokenize, type CodeLanguage, type Token } from "./highlight.js";
import { keystrokeTimes } from "./typewriter.js";

export type CodeTyperProps = {
  /** The code to type. Leading/trailing blank lines are trimmed. */
  code: string;
  /** Language for syntax colors. Default `"tsx"`. */
  language?: CodeLanguage;
  /** File name shown in the window tab. Omit to hide the title bar. */
  filename?: string;
  /** Show line numbers. Default `true`. */
  showLineNumbers?: boolean;
  /** Show a caret while typing. Default `true`. */
  cursor?: boolean;
  /** Natural, seeded typing rhythm with pauses at line ends. Default `true`. */
  humanize?: boolean;
  /** Seed for the rhythm. Default `1`. */
  seed?: number | string;
};

/** A token split into its typed part and its not-yet-typed part. */
export type TypedToken = Token & { typed: string; rest: string };

export type CodeTyperState = {
  lines: TypedToken[][];
  /** Index of the line the caret is on, and whether the caret shows. */
  caretLine: number;
  caretOpacity: number;
  panel: { opacity: number; y: number };
};

/** Splits a token list into lines (newlines are dropped from token texts). */
function toLines(tokens: Token[]): Token[][] {
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    const parts = t.text.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1]!.push({ text: part, type: t.type });
    });
  }
  return lines;
}

/** Pure state of a code typer: window appears, then the code is typed with colors. */
export function codeTyperState(progress: number, p: CodeTyperProps): CodeTyperState {
  const prog = clamp01(progress);
  const code = p.code.replace(/^\s*\n|\n\s*$/g, "");
  const lines = toLines(tokenize(code, p.language ?? "tsx"));
  const chars = Array.from(code.replace(/\n/g, "\n"));
  const times = keystrokeTimes(chars, p.humanize ?? true, p.seed ?? 1);
  const typeT = segment(prog, 0.12, 1);
  let count = 0;
  if (typeT > 0) while (count < times.length && times[count]! <= typeT + 1e-9) count++;

  // Walk lines/tokens, spending `count` characters (each newline costs one).
  let budget = count;
  let caretLine = 0;
  const typedLines = lines.map((line, li) => {
    if (li > 0) {
      if (budget > 0) {
        budget -= 1;
        caretLine = li;
      }
    }
    return line.map((tok): TypedToken => {
      const glyphs = Array.from(tok.text);
      const n = Math.max(0, Math.min(glyphs.length, budget));
      budget -= n;
      return { ...tok, typed: glyphs.slice(0, n).join(""), rest: glyphs.slice(n).join("") };
    });
  });
  const w = segment(prog, 0, 0.12);
  return {
    lines: typedLines,
    caretLine,
    caretOpacity: (p.cursor ?? true) && prog > 0 ? 1 : 0,
    panel: { opacity: w, y: (1 - w) * 0.75 },
  };
}
