// Turns one line of release notes (Markdown) into short plain text for a video.

const PR_URL = /https?:\/\/github\.com\/[\w.-]+\/[\w.-]+\/(?:pull|issues)\/(\d+)\S*/g;
const URL = /<?https?:\/\/[^\s)>]+>?/g;
const IMAGE = /!\[[^\]]*\]\([^)]*\)/g;
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const REF_LINK = /\[([^\]]+)\]\[[^\]]*\]/g;
const SHORTCODE = /:[a-z0-9_+-]+:/gi;
// A commit hash: 7 to 40 hex characters with at least one digit and one letter, so ordinary
// words ("deadline") and numbers ("1234567") stay.
const HASH = /\(?\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b\)?/g;
const HTML_TAG = /<\/?[a-z][^>]*>/gi;

export type Cleaned = { text: string; prNumbers: number[] };

/**
 * Strips Markdown and noise from one line: links keep their text, images, URLs, emoji
 * shortcodes, commit hashes and HTML go. Pull request URLs become `#123` (and are reported).
 */
export function cleanLine(line: string): Cleaned {
  const prNumbers: number[] = [];
  let s = line
    .replace(IMAGE, "")
    .replace(LINK, "$1")
    .replace(REF_LINK, "$1")
    .replace(PR_URL, (_, n: string) => {
      prNumbers.push(Number(n));
      return `#${n}`;
    })
    .replace(URL, "")
    .replace(HTML_TAG, "")
    .replace(SHORTCODE, "")
    .replace(HASH, "")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(^|\s)[*_](\S[^*_]*\S|\S)[*_](?=\s|$|[.,;:!?])/g, "$1$2");
  for (const m of s.matchAll(/#(\d+)\b/g)) {
    const n = Number(m[1]);
    if (!prNumbers.includes(n)) prNumbers.push(n);
  }
  s = s
    .replace(/\(\s*\)|\[\s*\]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim()
    .replace(/^(?:[-–—]+\s+|[:;,.\s])+|[-–—:;,\s]+$/g, "")
    .trim();
  return { text: s, prNumbers };
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : undefined;

function graphemes(s: string): string[] {
  return segmenter ? Array.from(segmenter.segment(s), (g) => g.segment) : Array.from(s);
}

/** Length in user-perceived characters (an emoji or an accented letter counts as one). */
export const textLength = (s: string) => graphemes(s).length;

/**
 * Shortens `text` to at most `max` characters, ellipsis included, cutting at the last space,
 * hyphen or slash when that keeps at least half (scripts without spaces, like Japanese, are cut
 * anywhere).
 */
export function truncate(text: string, max: number): string {
  const chars = graphemes(text);
  if (chars.length <= max) return text;
  const head = chars.slice(0, max - 1);
  let cut = head.length;
  for (let i = head.length - 1; i >= Math.ceil(max / 2); i--) {
    if (head[i] === " " || head[i] === "-" || head[i] === "/") {
      cut = i;
      break;
    }
  }
  return (
    head
      .slice(0, cut)
      .join("")
      .replace(/[\s,;:.–—/-]+$/, "") + "…"
  );
}

/** Upper-cases the first letter (no-op for scripts without case). */
export function capitalize(text: string): string {
  const [first = "", ...rest] = graphemes(text);
  return first.toLocaleUpperCase() + rest.join("");
}
