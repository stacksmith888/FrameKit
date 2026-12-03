// From parsed release notes to the Changelog video template's props: which changes to show,
// in what order, how long each line may be, and what fills the video when the notes are thin.
// Nothing is invented: a short release gets a "vX released" video, not made-up changes.
// Browser-safe.
import { truncate } from "./clean.js";
import { changelogPropsSchema, type ChangelogProps, type ThemeName } from "./template-schema.js";
import type { ChangeItem, ChangeKind, ParsedChangelog } from "./types.js";

/** Line lengths (in characters) that fit the template in all three sizes. */
export const LIMITS = {
  change: 48,
  highlightTitle: 40,
  caption: 90,
  toastTitle: 28,
  toastDescription: 80,
  productName: 32,
  outro: 40,
} as const;

/** Most change lines the template shows (its schema allows 7, one is kept for "+ N more"). */
export const MAX_ITEMS = 6;

/** The square video fits fewer changes (about five two-line rows). */
export const SIZE_MAX_ITEMS: Readonly<Record<string, number>> = { square: 4 };

export type BrandOptions = {
  productName: string;
  theme: ThemeName;
  /** #rrggbb, replaces the theme's primary color. */
  accent?: string;
  /** Logo URL or data URL. */
  logo?: string;
  /** Shown under the outro; any https:// is dropped. */
  url?: string;
  /** Outro headline. */
  outroText?: string;
  /** Change lines before "+ N more" (2 to 6). */
  maxItems?: number;
  /** The video size these props are for ("landscape", "square", "vertical"): see SIZE_MAX_ITEMS. */
  size?: string;
};

export type Selected = { kind: ChangeKind; item: ChangeItem };

/** The changes to show, most important first, and how many are left out. */
export function selectChanges(
  parsed: ParsedChangelog,
  maxItems = MAX_ITEMS,
): { shown: Selected[]; more: number } {
  const all = parsed.sections.flatMap((s) => s.items.map((item) => ({ kind: s.kind, item })));
  const max = Math.min(Math.max(1, Math.floor(maxItems)), MAX_ITEMS);
  // "+ 1 more" would take the line the last change needs: show it instead.
  if (all.length <= max + 1 && all.length <= 7) return { shown: all, more: 0 };
  return { shown: all.slice(0, max), more: all.length - max };
}

const TYPE: Record<ChangeKind, ChangelogProps["changes"][number]["type"]> = {
  breaking: "improved",
  feature: "new",
  improvement: "improved",
  fix: "fixed",
  other: "improved",
};

const LABEL: Record<ChangeKind, string> = {
  breaking: "Breaking change",
  feature: "New feature",
  improvement: "Improvement",
  fix: "Fix",
  other: "Change",
};

const VARIANT: Record<ChangeKind, "success" | "info" | "warning"> = {
  breaking: "warning",
  feature: "info",
  improvement: "info",
  fix: "success",
  other: "info",
};

const lineText = ({ kind, item }: Selected) =>
  truncate(kind === "breaking" ? `Breaking: ${item.text}` : item.text, LIMITS.change);

/** "June 30, 2026" from "2026-06-30" (always English: the template's copy is English). */
export function displayDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "example.com/changelog" from "https://example.com/changelog/". */
const shortUrl = (url: string | undefined) =>
  (url ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");

function credit(item: ChangeItem | undefined): string {
  if (!item) return "";
  const parts = [
    item.prNumber !== undefined ? `#${item.prNumber}` : "",
    item.author ? `by @${item.author}` : "",
  ].filter(Boolean);
  return parts.join(" ");
}

/** The Changelog template's props for a release, validated against the template's schema. */
export function toChangelogProps(parsed: ParsedChangelog, brand: BrandOptions): ChangelogProps {
  const sizeMax = brand.size ? SIZE_MAX_ITEMS[brand.size] : undefined;
  const { shown, more } = selectChanges(
    parsed,
    Math.min(brand.maxItems ?? MAX_ITEMS, sizeMax ?? MAX_ITEMS),
  );
  const v = parsed.version;
  const url = shortUrl(brand.url);

  const changes: ChangelogProps["changes"] = shown.map((s) => ({
    type: TYPE[s.kind],
    title: lineText(s),
  }));
  if (more > 0) {
    changes.push({
      type: "more",
      title: `+ ${more} more`,
      ...(url ? { description: truncate(`See ${url}`, LIMITS.change) } : {}),
    });
  }
  // The template lists 2 to 7 changes; a release with fewer says so plainly.
  if (changes.length === 0) changes.push({ type: "new", title: `v${v} released` });
  if (changes.length === 1) {
    changes.push({
      type: "more",
      title: "Read the full release notes",
      ...(url ? { description: truncate(url, LIMITS.change) } : {}),
    });
  }
  // The template keys lines by title: make repeats (after truncation) distinct.
  const titles = new Set<string>();
  for (const c of changes) {
    let t = c.title;
    for (let n = 2; titles.has(t); n++) t = `${c.title} (${n})`;
    titles.add(t);
    c.title = t;
  }

  const top = shown.find((s) => s.kind === "breaking" || s.kind === "feature") ?? shown[0];
  const name = truncate(brand.productName, LIMITS.productName);
  const highlight: ChangelogProps["highlights"][number] = top
    ? {
        kind: "toast",
        title: truncate(top.item.text, LIMITS.highlightTitle),
        caption: truncate(
          [`${LABEL[top.kind]} in v${v}`, credit(top.item)].filter(Boolean).join(", "),
          LIMITS.caption,
        ),
        toastTitle: truncate(LABEL[top.kind], LIMITS.toastTitle),
        toastDescription: truncate(top.item.text, LIMITS.toastDescription),
        variant: VARIANT[top.kind],
      }
    : {
        kind: "toast",
        title: truncate(`v${v} is out`, LIMITS.highlightTitle),
        caption: url ? truncate(`Release notes at ${url}`, LIMITS.caption) : "",
        toastTitle: truncate(name, LIMITS.toastTitle),
        toastDescription: truncate(`Version ${v} is available.`, LIMITS.toastDescription),
        variant: "success",
      };

  return changelogPropsSchema.parse({
    theme: brand.theme,
    ...(brand.accent ? { accent: brand.accent } : {}),
    product: { name, ...(brand.logo ? { logo: brand.logo } : {}), url },
    version: v,
    date: displayDate(parsed.date),
    changes,
    highlights: [highlight],
    outro: {
      headline: truncate(brand.outroText?.trim() || `Update to v${v}`, LIMITS.outro),
    },
  });
}
