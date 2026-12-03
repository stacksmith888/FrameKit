// Reads release notes in the common styles into one shape (ParsedChangelog):
//  - GitHub's generated notes: "## What's Changed", "* Text by @user in <PR URL>", optional
//    category headings (from .github/release.yml), "## New Contributors", "**Full Changelog**";
//  - Keep a Changelog: "## [1.2.0] - 2026-11-30" then "### Added / Changed / Deprecated /
//    Removed / Fixed / Security" (a whole CHANGELOG.md works: the matching version is picked);
//  - Conventional-commit bullets: "- feat(api): ...", "- fix: ...", "- perf: ...", "- feat!: ...";
//  - plain bullets, which are kept as "other".
// Browser-safe (no Node APIs).
import { capitalize, cleanLine } from "./clean.js";
import {
  CHANGE_KINDS,
  parsedChangelogSchema,
  type ChangeItem,
  type ChangeKind,
  type ParsedChangelog,
} from "./types.js";

export type ReleaseMeta = {
  /** The release tag, e.g. "v2.4.0" or "pkg@2.4.0"; the version is read from it. */
  tag?: string;
  /** Overrides the version read from the tag. */
  version?: string;
  /** The release date (ISO string or Date); defaults to the notes' own date, then today. */
  date?: string | Date;
  /** The release name. */
  title?: string;
};

/** Internal: noise (dependency bumps, docs, chores, CI, bot PRs) is left out of the result. */
type Kind = ChangeKind | "noise";

const HEADING_KINDS: [RegExp, Kind][] = [
  [/breaking/i, "breaking"],
  [/remov/i, "breaking"],
  [/^other\b/i, "other"],
  [/fix|bug|secur|patch/i, "fix"],
  [/add|feat|new|highlight/i, "feature"],
  [/chang|improv|enhanc|perf|refactor|deprecat|updat|optimi/i, "improvement"],
  [/doc|chore|maint|depend|internal|\bci\b|build|test|tooling|misc/i, "noise"],
];

const CONVENTIONAL: Record<string, Kind> = {
  feat: "feature",
  feature: "feature",
  fix: "fix",
  bugfix: "fix",
  hotfix: "fix",
  security: "fix",
  perf: "improvement",
  refactor: "improvement",
  revert: "improvement",
  docs: "noise",
  doc: "noise",
  chore: "noise",
  ci: "noise",
  build: "noise",
  test: "noise",
  tests: "noise",
  style: "noise",
  deps: "noise",
};

// Leading verbs of GitHub's generated lines (PR titles), which carry no category of their own.
const VERBS: [RegExp, Kind][] = [
  [/^(fix(e[sd])?|resolve[sd]?|correct(s|ed)?|patch(es|ed)?)\b/i, "fix"],
  [/^(add(s|ed)?|introduce[sd]?|new|support(s|ed)?|allow(s|ed)?|enable[sd]?)\b/i, "feature"],
  [
    /^(improve[sd]?|optimi[sz]e[sd]?|speed(s|ed)? up|faster|reduce[sd]?|update[sd]?|upgrade[sd]?|refactor(s|ed)?|make[s]? .* faster)\b/i,
    "improvement",
  ],
  [/^bump(s|ed)?\b/i, "noise"],
];

const HEADING = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/;
const BOLD_HEADING = /^\s{0,3}\*\*([^*]+?)\*\*:?\s*$/;
const BULLET = /^( {0,3})(?:[-*+]|\d+[.)])\s+(.+)$/;
const VERSION_HEADING =
  /^\s{0,3}#{1,3}\s*\[?v?(\d+(?:\.\d+)+(?:[-+][\w.-]+)?)\]?(?:\(.*?\))?(?:\s*[-–—(]\s*(\d{4}-\d{2}-\d{2})\)?)?/;

/** The version in a tag: "v2.4.0" → "2.4.0", "pkg@1.2.3" → "1.2.3", "release-7" → "release-7". */
export function versionFromTag(tag: string): string {
  const t = tag.replace(/^refs\/tags\//, "").trim();
  const last = t.slice(t.lastIndexOf("@") + 1);
  const m = /v?(\d+(?:\.\d+)*(?:-[\w.]+)?)/.exec(last);
  return m ? m[1]! : last.replace(/^v(?=\d)/, "");
}

/** Today (or `d`) as YYYY-MM-DD, in UTC. */
function isoDate(d: string | Date | undefined): string | undefined {
  if (d === undefined || d === "") return undefined;
  const date = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(date.getTime())) throw new Error(`Not a date: ${String(d)}`);
  return date.toISOString().slice(0, 10);
}

/** When the notes hold several versions (a CHANGELOG.md), keeps the wanted (or newest) one. */
function pickVersion(
  lines: string[],
  version: string | undefined,
): { lines: string[]; version?: string; date?: string } {
  const heads: { at: number; version: string; date?: string }[] = [];
  lines.forEach((line, at) => {
    const m = VERSION_HEADING.exec(line);
    if (m) heads.push({ at, version: m[1]!, date: m[2] });
  });
  if (heads.length === 0) return { lines };
  const wanted = version?.replace(/^v/, "");
  let i = wanted ? heads.findIndex((h) => h.version === wanted) : 0;
  // One version heading in a release body ("## 2.4" for tag v2.4.0): it is this release.
  if (i === -1 && heads.length === 1) i = 0;
  if (i === -1) {
    throw new Error(
      `The notes have no section for version ${wanted} (found ${heads
        .slice(0, 5)
        .map((h) => h.version)
        .join(", ")}${heads.length > 5 ? ", …" : ""}).`,
    );
  }
  const head = heads[i]!;
  const end = heads[i + 1]?.at ?? lines.length;
  // A level-1 or level-2 heading that is not a version (e.g. "## [Unreleased]" links) ends it too.
  return { lines: lines.slice(head.at + 1, end), version: head.version, date: head.date };
}

function headingKind(text: string): Kind | "contributors" | "whats-changed" | "skip" | null {
  if (/new contributors?/i.test(text)) return "contributors";
  if (/what'?s changed/i.test(text)) return "whats-changed";
  if (/full changelog|^contributors$|^thanks/i.test(text)) return "skip";
  for (const [re, kind] of HEADING_KINDS) if (re.test(text)) return kind;
  return null;
}

type Raw = ChangeItem & { kind: Kind };

/** One bullet: its kind (when the line says), text, PR and author. */
function readItem(
  bullet: string,
  sectionKind: Kind | null,
  generated: boolean,
  sectionPrefix: string | undefined,
): Raw | undefined {
  let line = bullet.trim();
  let author: string | undefined;
  let prNumber: number | undefined;

  // GitHub's generated line: "<title> by @user in https://github.com/o/r/pull/123".
  const gh = /^(.*?)\s+by\s+@([\w-]+(?:\[bot\])?)\s+in\s+(\S+)\s*$/.exec(line);
  if (gh) {
    line = gh[1]!;
    author = gh[2];
    const pr = /\/(?:pull|issues)\/(\d+)/.exec(gh[3]!);
    if (pr) prNumber = Number(pr[1]);
  } else {
    const by = /\s+(?:by|thanks to|via)\s+@([\w-]+(?:\[bot\])?)\)?\s*$/i.exec(line);
    if (by) {
      author = by[1];
      line = line.slice(0, by.index);
    }
  }

  // release-please's scope: "**api:** add thing".
  line = line.replace(/^\*\*[\w./-]+:\*\*\s*/, "");
  let kind: Kind | null = null;
  const conv = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/.exec(line);
  if (conv && conv[1]!.toLowerCase() in CONVENTIONAL) {
    kind = conv[3] ? "breaking" : CONVENTIONAL[conv[1]!.toLowerCase()]!;
    line = conv[4]!;
  }
  const breaking = /^\**(breaking( change)?s?)\**\s*[:!-]\s*/i.exec(line);
  if (breaking) {
    kind = "breaking";
    line = line.slice(breaking[0].length);
  }

  const cleaned = cleanLine(line);
  if (!/[\p{L}\p{N}]/u.test(cleaned.text.replace(/#\d+/g, ""))) return undefined;
  prNumber ??= cleaned.prNumbers[0];

  if (author?.endsWith("[bot]")) kind = "noise";
  let text = capitalize(cleaned.text);
  if (kind === null && sectionKind !== null && sectionPrefix) {
    // "### Removed" / "- The legacy v1 API" → "Removed the legacy v1 API".
    if (!text.toLowerCase().startsWith(sectionPrefix.toLowerCase())) {
      const rest = /^\p{Lu}\p{Ll}/u.test(text) ? text[0]!.toLowerCase() + text.slice(1) : text;
      text = `${sectionPrefix} ${rest}`;
    }
  }
  kind ??= sectionKind;
  if (kind === null && generated) {
    kind = VERBS.find(([re]) => re.test(cleaned.text))?.[1] ?? null;
  }
  return {
    kind: kind ?? "other",
    text,
    ...(prNumber !== undefined ? { prNumber } : {}),
    ...(author && !author.endsWith("[bot]") ? { author } : {}),
  };
}

/**
 * Parses release notes. Throws when no version can be found (pass `tag` or `version`).
 * The result passes parsedChangelogSchema.
 */
export function parseReleaseNotes(notes: string, meta: ReleaseMeta = {}): ParsedChangelog {
  const wantedVersion = meta.version ?? (meta.tag ? versionFromTag(meta.tag) : undefined);
  const all = notes
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split("\n");
  const picked = pickVersion(all, wantedVersion);
  const version = wantedVersion ?? picked.version;
  if (!version) throw new Error("No version: pass the release tag (or --version).");

  const raws: Raw[] = [];
  const contributors: string[] = [];
  const addContributor = (login: string | undefined) => {
    if (login && !login.endsWith("[bot]") && !contributors.includes(login))
      contributors.push(login);
  };

  let sectionKind: Kind | null = null;
  let sectionPrefix: string | undefined;
  let mode: "items" | "contributors" | "skip" = "items";
  let generated = false;

  for (const line of picked.lines) {
    const heading = HEADING.exec(line)?.[1] ?? BOLD_HEADING.exec(line)?.[1];
    if (heading !== undefined) {
      const h = headingKind(cleanLine(heading).text || heading);
      if (h === "contributors") mode = "contributors";
      else if (h === "skip") mode = "skip";
      else {
        mode = "items";
        if (h === "whats-changed") {
          generated = true;
          sectionKind = null;
        } else sectionKind = h;
        const ht = heading.toLowerCase();
        sectionPrefix = /remov/.test(ht)
          ? "Removed"
          : /deprecat/.test(ht)
            ? "Deprecated:"
            : undefined;
      }
      continue;
    }
    if (/^\s*\*\*full changelog\*\*/i.test(line)) continue;
    const bullet = BULLET.exec(line);
    if (!bullet) continue;
    const text = bullet[2]!;
    if (mode === "skip") continue;
    if (mode === "contributors") {
      addContributor(/@([\w-]+(?:\[bot\])?)/.exec(text)?.[1]);
      continue;
    }
    // GitHub's line shape marks generated notes even without the "What's Changed" heading.
    if (/\sby\s+@[\w-]+(?:\[bot\])?\s+in\s+https?:\/\//.test(text)) generated = true;
    const item = readItem(text, sectionKind, generated, sectionPrefix);
    if (!item) continue;
    addContributor(item.author);
    raws.push(item);
  }

  const seen = new Set<string>();
  const byKind = new Map<Kind, ChangeItem[]>();
  for (const { kind, ...item } of raws) {
    const key = item.text.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    byKind.set(kind, [...(byKind.get(kind) ?? []), item]);
  }
  const sections = CHANGE_KINDS.map((kind) => ({
    kind,
    items: byKind.get(kind) ?? [],
  })).filter((s) => s.items.length > 0);

  const title = meta.title ? cleanLine(meta.title).text : "";
  return parsedChangelogSchema.parse({
    version,
    date: isoDate(meta.date) ?? picked.date ?? isoDate(new Date())!,
    title: title && title !== meta.tag ? title : `v${version}`,
    sections,
    contributors,
  });
}
