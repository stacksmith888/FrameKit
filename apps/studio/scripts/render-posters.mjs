// Renders the poster stills the docs site shows before a template's Player loads: every template
// in every format, at its `posterSeconds` moment, with the sample props. Half size JPEGs, written
// to apps/docs/public/posters/<slug>-<format>.jpg and committed (re-run after changing a template).
//
//   pnpm --filter @framekit/studio render:posters
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(studio, "../docs/public/posters");
const FPS = 30;
const FORMATS = ["Vertical", "Square", "Landscape"];

// slug, id and posterSeconds from templates/meta.ts (read as text: no TypeScript loader needed).
const meta = readFileSync(join(studio, "src/templates/meta.ts"), "utf8");
const templates = [
  ...meta.matchAll(/slug: "([\w-]+)",\s*posterSeconds: ([\d.]+),\s*id: "(\w+)"/g),
].map(([, slug, seconds, id]) => ({ slug, seconds: Number(seconds), id }));
if (templates.length !== 4) {
  console.error(`expected 4 templates in meta.ts, found ${templates.length}`);
  process.exit(1);
}

function remotion(args) {
  const res = spawnSync("pnpm", ["exec", "remotion", ...args], {
    cwd: studio,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const bundleDir = join(studio, "build");
remotion(["bundle", "--out-dir", bundleDir]);
mkdirSync(outDir, { recursive: true });
for (const t of templates) {
  for (const format of FORMATS) {
    const out = join(outDir, `${t.slug}-${format.toLowerCase()}.jpg`);
    remotion([
      "still",
      bundleDir,
      `${t.id}-${format}`,
      out,
      `--frame=${Math.round(t.seconds * FPS)}`,
      "--image-format=jpeg",
      "--jpeg-quality=80",
      "--scale=0.5",
    ]);
  }
}
console.log(`posters -> ${outDir}`);
