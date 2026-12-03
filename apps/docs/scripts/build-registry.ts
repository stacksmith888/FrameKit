/**
 * Builds the shadcn registry from the kit's source.
 *
 * - One item per component (its core, View, web and Remotion files), plus `framekit-base`
 *   with the shared helpers, theme, timing hooks and framekit.css. Component items depend on
 *   the base by URL, so `npx shadcn add <site>/r/counter.json` pulls in everything it needs.
 * - Files are found by following the real imports, so an item contains exactly what its
 *   component uses. Imports are rewritten from `./x.js` (Node ESM, used by the npm package)
 *   to `./x`, which app bundlers resolve.
 * - Files keep the kit's folder layout under `@components/framekit/` (the user's components
 *   alias from components.json), so relative imports keep working.
 * - Free items are built to public/r (served by the site). Without paid plans (src/lib/plans.ts)
 *   every item is free. With them, Pro items are built to .registry/pro-out/r, which is never
 *   public: license holders get them from the private registry (/r/pro/<name>.json).
 *
 * Run: pnpm gen:registry (part of `dev` and `build`). Set NEXT_PUBLIC_SITE_URL for production.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { catalog } from "../src/lib/catalog";
import { REMOTION_LICENSE_NOTE, REMOTION_PRICING_URL } from "../src/lib/pricing";
import { SITE_URL } from "../src/lib/site";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const kitSrc = resolve(docs, "../../packages/kit/src");
const work = join(docs, ".registry");
const srcOut = join(work, "src/framekit");
const TARGET_ROOT = "@components/framekit";
export const BASE = "framekit-base";

/** Shared files every component uses (plus whatever they import). */
const BASE_ENTRIES = [
  "core/math.ts",
  "core/easing.ts",
  "core/random.ts",
  "core/timing.ts",
  "core/cx.ts",
  "core/color.ts",
  "core/format.ts",
  "theme/index.ts",
  "views/media.tsx",
  "web/useWebProgress.ts",
  "web/useWebAnimation.ts",
  "remotion/useRemotionProgress.ts",
];

const IMPORT_RE = /(?:import|export)\s[^"';]*?from\s+["']([^"']+)["']|import\s+["']([^"']+)["']/g;

function specifiers(code: string): string[] {
  return [...code.matchAll(IMPORT_RE)].map((m) => (m[1] ?? m[2])!);
}

/** Resolves a relative `.js` specifier to the kit source file it names. */
function resolveLocal(from: string, spec: string): string {
  const base = posix.join(posix.dirname(from), spec).replace(/\.js$/, "");
  for (const ext of [".ts", ".tsx"]) {
    try {
      readFileSync(join(kitSrc, base + ext));
      return base + ext;
    } catch {
      // try the next extension
    }
  }
  throw new Error(`cannot resolve ${spec} from ${from}`);
}

/** All kit files reachable from `entries`, and the npm packages they import. */
function closure(entries: string[]) {
  const files = new Set<string>();
  const packages = new Set<string>();
  const visit = (f: string) => {
    if (files.has(f)) return;
    files.add(f);
    for (const spec of specifiers(readFileSync(join(kitSrc, f), "utf8"))) {
      if (spec.startsWith(".")) visit(resolveLocal(f, spec));
      else
        packages.add(
          spec
            .split("/")
            .slice(0, spec.startsWith("@") ? 2 : 1)
            .join("/"),
        );
    }
  };
  entries.forEach(visit);
  return { files, packages };
}

function fileType(f: string) {
  return f.startsWith("core/") || f.startsWith("theme/") ? "registry:lib" : "registry:component";
}

function copySource(f: string) {
  const code = readFileSync(join(kitSrc, f), "utf8").replace(
    /(from\s+["'])(\.{1,2}\/[^"']+)\.js(["'])/g,
    "$1$2$3",
  );
  mkdirSync(dirname(join(srcOut, f)), { recursive: true });
  writeFileSync(join(srcOut, f), code);
}

const toItemFile = (f: string) => ({
  path: relative(docs, join(srcOut, f)).replace(/\\/g, "/"),
  type: fileType(f),
  target: `${TARGET_ROOT}/${f}`,
});

// Peer packages the user's app already has.
const IMPLICIT = new Set(["react", "react-dom"]);

export function buildRegistry() {
  rmSync(work, { recursive: true, force: true });
  const base = closure(BASE_ENTRIES);
  base.files.forEach(copySource);
  copyCss();

  const baseItem = {
    name: BASE,
    type: "registry:lib",
    title: "FrameKit base",
    description:
      "Shared FrameKit helpers: easing, seeded random, timing, number formatting, theme presets and ThemeProvider, and the web/Remotion progress hooks.",
    dependencies: [...base.packages].filter((p) => !IMPLICIT.has(p)),
    files: [
      ...[...base.files].sort().map(toItemFile),
      {
        path: relative(docs, join(srcOut, "framekit.css")).replace(/\\/g, "/"),
        type: "registry:file",
        target: `${TARGET_ROOT}/framekit.css`,
      },
    ],
    docs: [
      "FrameKit installed to components/framekit/. Add the theme to your global CSS, after Tailwind:",
      '  @import "tailwindcss";',
      '  @import "../components/framekit/framekit.css";  /* adjust the path to your CSS file */',
      'Then wrap content in <ThemeProvider theme="dark"> from components/framekit/theme/ThemeProvider.',
      `${REMOTION_LICENSE_NOTE} ${REMOTION_PRICING_URL}`,
    ].join("\n"),
  };

  const free: object[] = [baseItem];
  const pro: object[] = [];
  const report: string[] = [];
  for (const entry of catalog) {
    const N = entry.name;
    const { files, packages } = closure([
      `views/${N}View.tsx`,
      `web/${N}.tsx`,
      `remotion/${N}.tsx`,
    ]);
    const own = [...files].filter((f) => !base.files.has(f)).sort();
    own.forEach(copySource);
    const item = {
      name: entry.slug,
      type: "registry:component",
      title: entry.title,
      description: entry.summary,
      dependencies: [...packages].filter((p) => !IMPLICIT.has(p)),
      registryDependencies: [`${SITE_URL}/r/${BASE}.json`],
      files: own.map(toItemFile),
      categories: [entry.category, entry.tier],
    };
    (entry.tier === "free" ? free : pro).push(item);
    report.push(`${entry.tier.padEnd(4)} ${entry.slug.padEnd(16)} ${own.join(", ")}`);
  }

  // A free item must never contain a Pro component's View or adapters.
  const proNames = catalog.filter((c) => c.tier === "pro").map((c) => c.name);
  for (const item of free as Array<{ name: string; files: Array<{ target: string }> }>) {
    for (const f of item.files) {
      const leaked = proNames.find((n) =>
        new RegExp(`/(views/${n}View|web/${n}|remotion/${n})\\.tsx$`).test(f.target),
      );
      if (leaked) throw new Error(`free item ${item.name} would ship Pro component ${leaked}`);
    }
  }

  const registry = (name: string, items: object[]) => ({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name,
    homepage: SITE_URL,
    items,
  });
  mkdirSync(join(work, "free"), { recursive: true });
  mkdirSync(join(work, "pro"), { recursive: true });
  writeFileSync(
    join(work, "free/registry.json"),
    JSON.stringify(registry("framekit", free), null, 2),
  );
  writeFileSync(
    join(work, "pro/registry.json"),
    JSON.stringify(registry("framekit-pro", pro), null, 2),
  );

  rmSync(join(docs, "public/r"), { recursive: true, force: true });
  shadcnBuild(".registry/free/registry.json", "public/r");
  shadcnBuild(".registry/pro/registry.json", ".registry/pro-out/r");
  return { free: free.length, pro: pro.length, report };
}

function copyCss() {
  const css = readFileSync(join(kitSrc, "theme/framekit.css"), "utf8");
  writeFileSync(join(srcOut, "framekit.css"), css);
}

function shadcnBuild(registry: string, out: string) {
  const bin = join(docs, "node_modules/shadcn/dist/index.js");
  execFileSync(process.execPath, [bin, "build", registry, "--output", out, "--cwd", docs], {
    stdio: ["ignore", "ignore", "inherit"],
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { free, pro, report } = buildRegistry();
  if (process.argv.includes("--verbose")) console.log(report.join("\n"));
  console.log(`registry: ${free} free items -> public/r, ${pro} pro items -> .registry/pro-out/r`);
}
