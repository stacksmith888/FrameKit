import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import { componentEntry, EXAMPLES, exampleSources, examplesUsing, formatSeconds } from "./examples";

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

  it("formats lengths", () => {
    expect(formatSeconds(6.5)).toBe("6.5 s");
    expect(formatSeconds(12)).toBe("12 s");
  });
});
