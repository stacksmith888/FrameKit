import { describe, expect, it } from "vitest";
import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import { catalog } from "./catalog";
import {
  componentEntry,
  EXAMPLES,
  examplesForTemplate,
  exampleSources,
  examplesUsing,
  formatSeconds,
} from "./examples";

describe("examples on the docs site", () => {
  it.each(EXAMPLES.map((e) => [e.id, e] as const))(
    "%s: its source files are readable for its page",
    (_id, e) => {
      const files = exampleSources(e);
      expect(files.slice(0, 3).map((f) => f.name)).toEqual([
        "index.tsx",
        "schema.ts",
        "props.json",
      ]);
      expect(files.every((f) => f.code.length > 0)).toBe(true);
      expect(files.map((f) => f.name)).not.toContain("README.md");
    },
  );

  it("links every component an example uses to its docs page", () => {
    for (const e of EXAMPLES) {
      for (const c of e.components) expect(componentEntry(c), `${e.id}: ${c}`).toBeDefined();
    }
  });

  it("lists examples on the pages of the components they use", () => {
    const counter = catalog.find((c) => c.slug === "counter")!;
    expect(examplesUsing(counter).map((e) => e.id)).toContain("event-countdown");
  });

  it("links templates both ways: every template an example names exists", () => {
    const slugs = TEMPLATE_META.map((m) => m.slug);
    for (const e of EXAMPLES) {
      for (const t of e.templates ?? []) expect(slugs, `${e.id}: ${t}`).toContain(t);
    }
    expect(examplesForTemplate("app-preview").map((e) => e.id)).toContain("mobile-app-preview");
  });

  it("never shows a binary file (a recording) as source", () => {
    const e = EXAMPLES.find((x) => x.id === "screen-recording-explainer")!;
    expect(exampleSources(e).map((f) => f.name)).not.toContain("recording.mp4");
  });

  it("formats lengths", () => {
    expect(formatSeconds(6.5)).toBe("6.5 s");
    expect(formatSeconds(12)).toBe("12 s");
  });
});
