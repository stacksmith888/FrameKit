// Renders the poster stills the docs site shows before a Remotion Player loads. Half size JPEGs,
// committed (re-run after changing a template or a demo):
//   - every template in every format, at its `posterSeconds` moment, with the sample props:
//     apps/docs/public/posters/<slug>-<format>.jpg
//   - every component demo at its last frame, dark theme (the component pages' default):
//     apps/docs/public/posters/components/<slug>.jpg
//   - the home page's CounterShowcase at its last frame, default props:
//     apps/docs/public/posters/counter-showcase.jpg
//
//   pnpm --filter @framekit/studio render:posters                 # everything
//   pnpm --filter @framekit/studio render:posters area-chart sparkline   # only these slugs
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(studio, "../docs/public/posters");
const FPS = 30;
const FORMATS = ["Vertical", "Square", "Landscape"];

// slug, id and posterSeconds from templates/info.ts (read as text: no TypeScript loader needed).
const meta = readFileSync(join(studio, "src/templates/info.ts"), "utf8");
const templates = [
  ...meta.matchAll(/slug: "([\w-]+)",\s*posterSeconds: ([\d.]+),\s*id: "(\w+)"/g),
].map(([, slug, seconds, id]) => ({ slug, seconds: Number(seconds), id }));
if (templates.length !== 11) {
  console.error(`expected 11 templates in info.ts, found ${templates.length}`);
  process.exit(1);
}

// slug, composition id and length from demos/specs.tsx.
const specs = readFileSync(join(studio, "src/demos/specs.tsx"), "utf8");
const demos = [
  ...specs.matchAll(/slug: "([\w-]+)",\s*component: "(\w+)",\s*durationInFrames: (\d+)/g),
].map(([, slug, id, frames]) => ({ slug, id, frames: Number(frames) }));
if (demos.length !== 42) {
  console.error(`expected 42 demos in specs.tsx, found ${demos.length}`);
  process.exit(1);
}

// CounterShowcase length from compositions/index.ts.
const showcaseFrames = Number(
  /COUNTER_SHOWCASE_FRAMES = (\d+)/.exec(
    readFileSync(join(studio, "src/compositions/index.ts"), "utf8"),
  )?.[1],
);
if (!showcaseFrames) {
  console.error("COUNTER_SHOWCASE_FRAMES not found in compositions/index.ts");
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
const only = process.argv.slice(2);
const wanted = (slug) => only.length === 0 || only.includes(slug);

for (const t of templates.filter((t) => wanted(t.slug))) {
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
mkdirSync(join(outDir, "components"), { recursive: true });
for (const d of demos.filter((d) => wanted(d.slug))) {
  remotion([
    "still",
    bundleDir,
    d.id,
    join(outDir, "components", `${d.slug}.jpg`),
    `--frame=${d.frames - 1}`,
    "--image-format=jpeg",
    "--jpeg-quality=80",
    "--scale=0.5",
  ]);
}
if (wanted("counter-showcase"))
  remotion([
    "still",
    bundleDir,
    "CounterShowcase",
    join(outDir, "counter-showcase.jpg"),
    `--frame=${showcaseFrames - 1}`,
    "--image-format=jpeg",
    "--jpeg-quality=80",
    "--scale=0.5",
  ]);
console.log(`posters -> ${outDir}`);
