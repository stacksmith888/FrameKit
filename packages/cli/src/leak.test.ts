// Pro code is never in a public package: scans everything @framekit/cli publishes (src, dist,
// schema, README) for code from the video templates. The templates' props schemas are public
// (the docs document them, and the CLI mirrors the Changelog one), so schema.ts files are not
// markers; every other template source line long enough to be distinctive is.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const cli = path.resolve(import.meta.dirname, "..");
const templates = path.resolve(cli, "../../apps/studio/src/templates");
const automation = path.resolve(cli, "../../apps/studio/src/automation");

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => path.join(d.parentPath, d.name));
}

/** Distinctive lines of template code (not imports, comments, schemas or bare JSX). */
function markers(): string[] {
  const lines = new Set<string>();
  for (const file of [...walk(templates), ...walk(automation)]) {
    if (!/\.tsx?$/.test(file) || /schema\.ts$|versions\.ts$|\.test\./.test(file)) continue;
    for (const raw of readFileSync(file, "utf8").split("\n")) {
      const line = raw.trim();
      if (
        line.length >= 32 &&
        !/^(import|export \{|export type|\/\/|\/\*|\*)/.test(line) &&
        /[(=]/.test(line)
      ) {
        lines.add(line);
      }
    }
  }
  return [...lines];
}

/** What the package publishes: its "files" plus README, and the source it is built from. */
function published(): string[] {
  const pkg = JSON.parse(readFileSync(path.join(cli, "package.json"), "utf8")) as {
    files: string[];
  };
  const roots = [...pkg.files, "src", "README.md"];
  return roots
    .flatMap((r) => {
      const p = path.join(cli, r);
      return existsSync(p) && !p.endsWith(".md") ? walk(p) : existsSync(p) ? [p] : [];
    })
    .filter((f) => !/\.test\.|__snapshots__/.test(f) && !f.endsWith(".map"));
}

describe("public package", () => {
  it("contains no template source", () => {
    const found = markers();
    expect(found.length).toBeGreaterThan(100);
    const files = published();
    expect(files.some((f) => f.includes(`${path.sep}src${path.sep}`))).toBe(true);
    const leaks: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const line of found) {
        if (text.includes(line)) leaks.push(`${path.relative(cli, file)}: ${line}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it("does not depend on Pro packages at run time", () => {
    const pkg = JSON.parse(readFileSync(path.join(cli, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    expect(Object.keys(pkg.dependencies).filter((d) => d.startsWith("@framekit/"))).toEqual([]);
  });
});
