import { describe, expect, it } from "vitest";
import { BUNDLE_VERSIONS } from "./versions.js";

// Untyped: the studio's source is bundler-style TypeScript (see template-schema.test.ts).
const STUDIO_VERSIONS: string = "@framekit/studio/automation/versions";

describe("bundle versions", () => {
  it("are the ones the studio builds", async () => {
    const studio = (await import(STUDIO_VERSIONS)) as { BUNDLE_VERSIONS: object };
    expect(BUNDLE_VERSIONS).toEqual(studio.BUNDLE_VERSIONS);
  });
});
