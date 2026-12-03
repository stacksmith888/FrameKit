// The examples gallery's data for the docs pages: the studio's catalog, each example's source
// files (read from apps/studio/src/examples at build time; the pages are static) and links to
// the components they use.
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import {
  EXAMPLE_CATEGORIES,
  EXAMPLE_SIZES,
  EXAMPLES,
  examplePath,
  type ExampleEntry,
} from "@framekit/studio/examples/catalog";
import { catalog, type CatalogEntry } from "./catalog";

export { EXAMPLE_CATEGORIES, EXAMPLE_SIZES, EXAMPLES, type ExampleEntry };

/** apps/studio/src/examples, from the docs app (the working directory of build, dev and tests). */
export const EXAMPLES_DIR = resolve(process.cwd(), "../studio/src/examples");

export type SourceFile = { name: string; lang: string; code: string };

const LANGS: Record<string, string> = {
  ".tsx": "tsx",
  ".ts": "ts",
  ".json": "json",
  ".csv": "csv",
  ".md": "md",
};

/** The files shown on the example's page first, in this order; any others follow, sorted. */
const FIRST = ["index.tsx", "schema.ts", "props.json"];

/** The example's source files: its text files except the README (a recording isn't shown). */
export function exampleSources(e: ExampleEntry): SourceFile[] {
  const dir = join(EXAMPLES_DIR, examplePath(e));
  const names = readdirSync(dir).filter(
    (n) => n !== "README.md" && !n.endsWith(".test.ts") && extname(n) in LANGS,
  );
  const ordered = [
    ...FIRST.filter((n) => names.includes(n)),
    ...names.filter((n) => !FIRST.includes(n)).sort(),
  ];
  return ordered.map((name) => ({
    name,
    lang: LANGS[extname(name)] ?? "text",
    code: readFileSync(join(dir, name), "utf8"),
  }));
}

/** The docs page of a kit component, by its export name (or display name, e.g. AnimatedCounter). */
export function componentEntry(name: string): CatalogEntry | undefined {
  return catalog.find((c) => c.name === name || c.title === name);
}

/** Examples that use a component, given its catalog entry. */
export function examplesUsing(entry: Pick<CatalogEntry, "name" | "title">): ExampleEntry[] {
  return EXAMPLES.filter((e) => e.components.some((c) => c === entry.name || c === entry.title));
}

/** Examples built from, or close to, a template (catalog `templates`), by template slug. */
export function examplesForTemplate(slug: string): ExampleEntry[] {
  return EXAMPLES.filter((e) => e.templates?.includes(slug));
}

export const categoryOf = (e: ExampleEntry) => EXAMPLE_CATEGORIES.find((c) => c.id === e.category)!;

/** "6.5 s" */
export const formatSeconds = (s: number) => `${Number.isInteger(s) ? s : s.toFixed(1)} s`;

export const posterSrc = (id: string, size: string) => `/examples/posters/${id}-${size}.webp`;
export const previewSrc = (id: string) => `/examples/previews/${id}.mp4`;
