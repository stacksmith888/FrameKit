import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const SRC = dirname(fileURLToPath(import.meta.url));

/**
 * Static + dynamic import specifiers of a file, ignoring type-only imports. Parsed with the
 * TypeScript compiler, so import-like text inside strings (code samples) is not mistaken for one.
 */
function specifiers(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest);
  const out: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly) {
      out.push((node.moduleSpecifier as ts.StringLiteral).text);
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && !node.isTypeOnly) {
      out.push((node.moduleSpecifier as ts.StringLiteral).text);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      out.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return out;
}

function resolveLocal(from: string, spec: string): string | null {
  const base = resolve(dirname(from), spec).replace(/\.js$/, "");
  for (const ext of [".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    if (existsSync(base + ext)) return base + ext;
  }
  return null;
}

/** Every file reachable from `entry`, and every bare package it imports. */
function graph(entry: string) {
  const files = new Set<string>();
  const packages = new Map<string, string>();
  const stack = [entry];
  while (stack.length) {
    const file = stack.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    for (const spec of specifiers(file)) {
      if (spec.startsWith(".")) {
        const next = resolveLocal(file, spec);
        if (!next) throw new Error(`Unresolved import ${spec} in ${file}`);
        stack.push(next);
      } else {
        packages.set(spec, file);
      }
    }
  }
  return { files, packages };
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const isRemotion = (spec: string) => spec === "remotion" || spec.startsWith("@remotion/");

describe("entry point boundaries", () => {
  it("@framekit/kit/web has no import path to remotion", () => {
    const { packages, files } = graph(join(SRC, "web/index.ts"));
    expect(files.size).toBeGreaterThan(3);
    const offenders = [...packages].filter(([spec]) => isRemotion(spec));
    expect(offenders, `remotion reached from: ${offenders.map(([, f]) => f).join(", ")}`).toEqual(
      [],
    );
  });

  it("the boundary check really detects remotion (sanity)", () => {
    const { packages } = graph(join(SRC, "remotion/index.ts"));
    expect([...packages.keys()].some(isRemotion)).toBe(true);
  });

  it("core/ is framework-free: no react, react-dom or remotion", () => {
    const core = walk(join(SRC, "core")).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));
    for (const file of core) {
      for (const spec of specifiers(file)) {
        expect(spec.startsWith("."), `${file} imports ${spec}`).toBe(true);
      }
    }
  });

  it("views/ only import react, core and other views", () => {
    const views = walk(join(SRC, "views")).filter(
      (f) => /\.tsx?$/.test(f) && !f.includes(".test."),
    );
    for (const file of views) {
      for (const spec of specifiers(file)) {
        const ok = spec === "react" || spec.startsWith("../core/") || spec.startsWith("./");
        expect(ok, `${file} imports ${spec}`).toBe(true);
      }
    }
  });

  it("schemas stay out of the web and remotion entries", () => {
    for (const entry of ["web/index.ts", "remotion/index.ts"]) {
      const { files, packages } = graph(join(SRC, entry));
      const schemaFiles = [...files].filter((f) => f.includes(`${join(SRC, "schemas")}`));
      expect(schemaFiles, `${entry} reaches schemas/`).toEqual([]);
      expect(packages.has("zod"), `${entry} imports zod`).toBe(false);
    }
  });

  it("schemas/slots and schemas/timing load without Remotion", () => {
    // Pages import these alone to render from schema values without pulling in Remotion.
    for (const entry of ["schemas/slots.tsx", "schemas/timing.ts"]) {
      const { packages } = graph(join(SRC, entry));
      expect(packages.has("@remotion/zod-types"), `${entry} imports @remotion/zod-types`).toBe(
        false,
      );
      expect(packages.has("remotion"), `${entry} imports remotion`).toBe(false);
    }
  });

  it("schemas/ only import zod, @remotion/zod-types, react and kit code", () => {
    const files = walk(join(SRC, "schemas")).filter(
      (f) => /\.tsx?$/.test(f) && !f.includes(".test."),
    );
    expect(files.length).toBeGreaterThan(24);
    for (const file of files) {
      for (const spec of specifiers(file)) {
        const ok =
          ["zod", "@remotion/zod-types", "react"].includes(spec) ||
          /^\.\.\/(core|views)\//.test(spec) ||
          spec.startsWith("./");
        expect(ok, `${file} imports ${spec}`).toBe(true);
      }
    }
  });
});
