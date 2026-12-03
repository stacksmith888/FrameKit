import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cleanLine, truncate } from "./clean.js";
import { parseReleaseNotes, versionFromTag } from "./parse.js";
import { parsedChangelogSchema, type ParsedChangelog } from "./types.js";

const fixture = (name: string) =>
  readFileSync(new URL(`../../test/fixtures/${name}.md`, import.meta.url), "utf8");

const kinds = (p: ParsedChangelog) =>
  Object.fromEntries(p.sections.map((s) => [s.kind, s.items.map((i) => i.text)]));

describe("cleanLine", () => {
  it("keeps link text and PR numbers, drops URLs, shortcodes, hashes and Markdown", () => {
    expect(
      cleanLine(
        ":rocket: **Faster** [search](https://x.dev/s) in `api` (#12) (a1b2c3d) https://x.dev/more",
      ),
    ).toEqual({ text: "Faster search in api (#12)", prNumbers: [12] });
    expect(cleanLine("See https://github.com/o/r/pull/77 for details")).toEqual({
      text: "See #77 for details",
      prNumbers: [77],
    });
  });

  it("keeps words and numbers that only look like hashes", () => {
    expect(cleanLine("Raise the limit to 1234567 rows").text).toBe(
      "Raise the limit to 1234567 rows",
    );
    expect(cleanLine("Handle the deadline field").text).toBe("Handle the deadline field");
  });
});

describe("truncate", () => {
  it("cuts at a word boundary and adds an ellipsis", () => {
    expect(truncate("Add a fully keyboard-accessible command palette", 30)).toBe(
      "Add a fully keyboard…",
    );
    expect(truncate("Short", 30)).toBe("Short");
  });

  it("cuts text without spaces anywhere, by character not code unit", () => {
    const t = truncate("ダッシュボードにダークモードを追加しました", 10);
    expect(Array.from(t)).toHaveLength(10);
    expect(t.endsWith("…")).toBe(true);
    expect(truncate("Reports 📈📈📈📈📈📈", 10)).toBe("Reports…");
  });
});

describe("versionFromTag", () => {
  it.each([
    ["v2.4.0", "2.4.0"],
    ["2.4", "2.4"],
    ["@acme/sdk@1.2.3", "1.2.3"],
    ["refs/tags/v1.0.0-beta.2", "1.0.0-beta.2"],
    ["release-7", "7"],
    ["nightly", "nightly"],
  ])("%s → %s", (tag, version) => expect(versionFromTag(tag)).toBe(version));
});

describe("parseReleaseNotes", () => {
  it("reads GitHub's generated notes: authors, PRs, verbs, new contributors; no bot PRs", () => {
    const p = parseReleaseNotes(fixture("github-generated"), {
      tag: "v2.4.0",
      date: "2026-11-30T10:00:00Z",
    });
    expect(p.version).toBe("2.4.0");
    expect(p.date).toBe("2026-11-30");
    expect(p.title).toBe("v2.4.0");
    expect(kinds(p)).toEqual({
      feature: ["Add dark mode to the dashboard", "Support webhooks for alerts"],
      improvement: ["Speed up CSV import", "Update the onboarding copy"],
      fix: ["Fix crash when exporting an empty report"],
    });
    expect(p.sections[0]!.items[0]).toEqual({
      text: "Add dark mode to the dashboard",
      prNumber: 101,
      author: "alice",
    });
    // Bots are not credited.
    expect(p.contributors).toEqual(["alice", "bob", "carol", "dave"]);
  });

  it("orders sections breaking, features, improvements, fixes, other", () => {
    const p = parseReleaseNotes(fixture("github-categories"), { tag: "v3.0.0" });
    expect(p.sections.map((s) => s.kind)).toEqual(["breaking", "feature", "fix", "other"]);
    expect(kinds(p).breaking).toEqual(["Drop support for Node 18"]);
  });

  it("picks the release's section of a Keep a Changelog file", () => {
    const p = parseReleaseNotes(fixture("keep-a-changelog"), { tag: "v1.4.0" });
    expect(p.date).toBe("2026-11-20");
    expect(kinds(p)).toEqual({
      breaking: ["Removed the legacy v1 API"],
      feature: ["Scheduled exports to S3 (#88)", "--dry-run flag for the importer"],
      improvement: ["Faster search on large workspaces"],
      fix: ["Time zones in scheduled reports", "Upgrade the session library to fix CVE-2026-1234"],
    });
    expect(p.sections[1]!.items[0]!.prNumber).toBe(88);
  });

  it("takes the newest version of a changelog when no tag is given", () => {
    const p = parseReleaseNotes(fixture("keep-a-changelog"));
    expect(p.version).toBe("1.4.0");
  });

  it("explains a missing version section", () => {
    expect(() => parseReleaseNotes(fixture("keep-a-changelog"), { tag: "v9.9.9" })).toThrow(
      /no section for version 9\.9\.9 \(found 1\.4\.0, 1\.3\.0\)/,
    );
  });

  it("reads conventional-commit bullets; leaves out docs and chores", () => {
    const p = parseReleaseNotes(fixture("conventional"), { tag: "v5.0.0" });
    expect(kinds(p)).toEqual({
      breaking: ["Rename client.get to client.fetch"],
      feature: ["Add pagination to the list endpoints (#301)", "New date picker"],
      improvement: ["Cache the schema between requests", "Split the router"],
      fix: ["Handle empty responses (#303)"],
    });
  });

  it("reads release-please notes (scopes, issue links, commit links)", () => {
    const p = parseReleaseNotes(fixture("release-please"), { tag: "sdk-v2.1.0" });
    expect(p.version).toBe("2.1.0");
    expect(p.date).toBe("2026-11-28");
    expect(kinds(p)).toEqual({
      feature: ["Support passkeys (#41)", "Retry on 503 (#43)"],
      fix: ["Keep headers on redirect (#44)"],
    });
  });

  it("keeps plain bullets as other and ignores prose", () => {
    const p = parseReleaseNotes(fixture("plain"), { tag: "v1.1" });
    expect(kinds(p)).toEqual({
      other: [
        "New onboarding checklist",
        "Better error messages in the CLI",
        "Smaller install size",
      ],
    });
  });

  it("handles empty notes and notes that are only links", () => {
    for (const name of ["empty", "only-links"]) {
      const p = parseReleaseNotes(fixture(name), { tag: "v1.0.1" });
      expect(p.sections).toEqual([]);
      expect(p.contributors).toEqual([]);
    }
  });

  it("keeps non-English text whole", () => {
    const p = parseReleaseNotes(fixture("non-english"), { tag: "v0.9.0" });
    const texts = p.sections.flatMap((s) => s.items.map((i) => i.text));
    expect(texts).toContain("Exportación de informes en PDF con gráficos 📈");
    expect(texts).toContain("Correction du plantage à l'ouverture d'un rapport vide");
    expect(texts[0]).toMatch(/^ダッシュボード.*\(#12\)$/);
  });

  it("drops repeated lines", () => {
    const p = parseReleaseNotes(fixture("long"), { tag: "v4.0.0" });
    const all = p.sections.flatMap((s) => s.items);
    expect(all.filter((i) => i.text === "Fix the thing")).toHaveLength(1);
  });

  it("uses the release name as the title, not a repeat of the tag", () => {
    expect(parseReleaseNotes("", { tag: "v1.0.0", title: "v1.0.0" }).title).toBe("v1.0.0");
    expect(parseReleaseNotes("", { tag: "v1.0.0", title: "The **big** one" }).title).toBe(
      "The big one",
    );
  });

  it("always returns data that passes the schema", () => {
    for (const name of [
      "github-generated",
      "github-categories",
      "keep-a-changelog",
      "conventional",
      "release-please",
      "plain",
      "empty",
      "long",
      "non-english",
      "only-links",
    ]) {
      const p = parseReleaseNotes(fixture(name), { tag: "v1.4.0", date: "2026-12-01" });
      expect(parsedChangelogSchema.safeParse(p).success, name).toBe(true);
    }
  });

  it("needs a version", () => {
    expect(() => parseReleaseNotes("- a change")).toThrow(/No version/);
  });
});
