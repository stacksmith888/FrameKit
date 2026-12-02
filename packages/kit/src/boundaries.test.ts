import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = dirname(fileURLToPath(import.meta.url));
const IMPORT_RE =
  /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

/** Static + dynamic import specifiers of a file, ignoring type-only imports. */
function specifiers(file: string): string[] {
  const code = readFileSync(file, "utf8");
  const out: string[] = [];
  for (const m of code.matchAll(IMPORT_RE)) {
    if (/^(?:import|export)\s+type\s/.test(m[0])) continue;
    out.push((m[1] ?? m[2])!);
  }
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
});
