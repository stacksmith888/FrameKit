import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { textLength } from "./clean.js";
import { parseReleaseNotes } from "./parse.js";
import { LIMITS, selectChanges, toChangelogProps, type BrandOptions } from "./props.js";
import { changelogPropsSchema } from "./template-schema.js";

const fixture = (name: string) =>
  readFileSync(new URL(`../../test/fixtures/${name}.md`, import.meta.url), "utf8");

const brand: BrandOptions = {
  productName: "Acme",
  theme: "dark",
  accent: "#ff5a1f",
  url: "https://github.com/acme/app/releases/tag/v2.4.0",
  maxItems: 6,
};

const propsFor = (name: string, tag = "v2.4.0", b: Partial<BrandOptions> = {}) =>
  toChangelogProps(parseReleaseNotes(fixture(name), { tag, date: "2026-11-30" }), {
    ...brand,
    ...b,
  });

const FIXTURES = [
  ["github-generated", "v2.4.0"],
  ["github-categories", "v3.0.0"],
  ["keep-a-changelog", "v1.4.0"],
  ["conventional", "v5.0.0"],
  ["release-please", "v2.1.0"],
  ["plain", "v1.1"],
  ["empty", "v1.0.1"],
  ["long", "v4.0.0"],
  ["non-english", "v0.9.0"],
  ["only-links", "v1.0.1"],
] as const;

describe("toChangelogProps", () => {
  it.each(FIXTURES)("%s matches its snapshot and the template's schema", (name, tag) => {
    const props = propsFor(name, tag);
    expect(changelogPropsSchema.safeParse(props).success).toBe(true);
    expect(props).toMatchSnapshot();
  });

  it("keeps every line within the template's limits", () => {
    for (const [name, tag] of FIXTURES) {
      const p = propsFor(name, tag);
      for (const c of p.changes)
        expect(textLength(c.title), c.title).toBeLessThanOrEqual(LIMITS.change);
      for (const h of p.highlights) {
        expect(textLength(h.title)).toBeLessThanOrEqual(LIMITS.highlightTitle);
        expect(textLength(h.caption)).toBeLessThanOrEqual(LIMITS.caption);
      }
    }
  });

  it("puts breaking changes and features first, then lists the rest as + N more", () => {
    const p = propsFor("long", "v4.0.0", { maxItems: 4 });
    expect(p.changes.map((c) => c.title)).toEqual([
      expect.stringMatching(/^Add an extremely configurable.*…$/),
      "Add exports",
      "Add imports",
      "Add audit log",
      "+ 5 more",
    ]);
    expect(p.changes.at(-1)!.description).toBe("See github.com/acme/app/releases/tag/v2.4.0");
  });

  it("shows a breaking change as such", () => {
    const p = propsFor("github-categories", "v3.0.0");
    expect(p.changes[0]).toEqual({ type: "improved", title: "Breaking: Drop support for Node 18" });
    expect(p.highlights[0]).toMatchObject({
      title: "Drop support for Node 18",
      toastTitle: "Breaking change",
      variant: "warning",
      caption: "Breaking change in v3.0.0, #201 by @alice",
    });
  });

  it("lists fewer changes in the square video", () => {
    const p = propsFor("long", "v4.0.0", { size: "square" });
    expect(p.changes).toHaveLength(5);
    expect(p.changes.at(-1)!.title).toBe("+ 5 more");
    expect(propsFor("long", "v4.0.0", { size: "landscape" }).changes).toHaveLength(7);
  });

  it("makes an honest video from empty notes", () => {
    const p = propsFor("empty", "v1.0.1");
    expect(p.changes).toEqual([
      { type: "new", title: "v1.0.1 released" },
      {
        type: "more",
        title: "Read the full release notes",
        description: "github.com/acme/app/releases/tag/v2.4.0",
      },
    ]);
    expect(p.highlights[0]).toMatchObject({ title: "v1.0.1 is out", variant: "success" });
  });

  it("shows the last change instead of + 1 more", () => {
    const parsed = parseReleaseNotes(fixture("github-generated"), { tag: "v2.4.0" });
    // 5 changes.
    expect(selectChanges(parsed, 4)).toMatchObject({ more: 0 });
    expect(selectChanges(parsed, 4).shown).toHaveLength(5);
    expect(selectChanges(parsed, 3)).toMatchObject({ more: 2 });
    expect(selectChanges(parsed, 3).shown).toHaveLength(3);
  });

  it("applies the brand and the outro", () => {
    const p = propsFor("plain", "v1.1", {
      logo: "data:image/svg+xml;base64,PHN2Zy8+",
      outroText: "Try it today",
    });
    expect(p).toMatchObject({
      theme: "dark",
      accent: "#ff5a1f",
      product: {
        name: "Acme",
        logo: "data:image/svg+xml;base64,PHN2Zy8+",
        url: "github.com/acme/app/releases/tag/v2.4.0",
      },
      date: "November 30, 2026",
      outro: { headline: "Try it today" },
    });
  });

  it("gives repeated titles distinct keys", () => {
    const parsed = {
      version: "1.0.0",
      date: "2026-01-01",
      title: "v1.0.0",
      contributors: [],
      sections: [
        {
          kind: "feature" as const,
          items: [
            { text: "A very long change title that ends differently one" },
            { text: "A very long change title that ends differently two" },
          ],
        },
      ],
    };
    const titles = toChangelogProps(parsed, { ...brand, maxItems: 6 }).changes.map((c) => c.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
