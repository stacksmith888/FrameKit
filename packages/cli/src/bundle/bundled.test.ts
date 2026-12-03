import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bundledTemplate, TEMPLATES_DIR } from "./bundled.js";

describe("bundled templates", () => {
  it("are found in the package's templates folder", () => {
    const root = mkdtempSync(path.join(os.tmpdir(), "fk-templates-"));
    mkdirSync(path.join(root, "changelog"));
    writeFileSync(path.join(root, "changelog", "index.html"), "<html></html>");
    expect(bundledTemplate("changelog", root)).toEqual({
      dir: path.join(root, "changelog"),
      id: "changelog@1.0.0",
    });
    expect(() => bundledTemplate("stats-recap", root)).toThrow(/no stats-recap template.*--bundle/);
  });

  it("are published with the package", () => {
    const pkg = JSON.parse(
      readFileSync(path.resolve(import.meta.dirname, "../../package.json"), "utf8"),
    ) as { files: string[]; scripts: Record<string, string>; dependencies: Record<string, string> };
    expect(path.basename(TEMPLATES_DIR)).toBe("templates");
    expect(pkg.files).toContain("templates");
    expect(pkg.scripts.prepack).toMatch(/copy-templates\.mjs --require/);
    // The templates carry the FrameKit license they are under.
    expect(
      readFileSync(path.resolve(import.meta.dirname, "../../../kit/LICENSE.md"), "utf8"),
    ).toMatch(/^# FrameKit License/);
    // The templates are prebuilt bundles: no @framekit packages are needed at run time.
    expect(Object.keys(pkg.dependencies).filter((d) => d.startsWith("@framekit/"))).toEqual([]);
  });
});
