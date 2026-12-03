// Renders one template in all three formats (or the ones you pick) to <repo>/out/.
//
//   node scripts/render-template.mjs <TemplateId> <name> [--format=vertical,square] [remotion flags]
//
// Examples (from the repo root):
//   pnpm render:launch                              # out/launch-vertical.mp4, -square, -landscape
//   pnpm render:launch --format=vertical            # just the 1080×1920 version
//   pnpm render:stats --props=./my-stats.json       # your own props (validated by the schema)
//   pnpm render:changelog --frames=0-59             # a 2-second clip, e.g. for CI
//   pnpm render:launchkit --format=none --stills=5  # only the stills: out/launchkit-still-1.png …
//
// --stills=N also renders the template's N stills (the <TemplateId>-Stills composition) as PNGs.
// --format=none skips the videos.
//
// The project is bundled once, then each format is rendered from that bundle. Any other
// flags are passed to `remotion render` unchanged. Set FRAMEKIT_RENDER_CONCURRENCY to limit
// parallel frames on machines that run out of memory.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(studio, "../../out");
const FORMATS = { vertical: "Vertical", square: "Square", landscape: "Landscape" };

const [id, name, ...rest] = process.argv.slice(2);
if (!id || !name) {
  console.error("usage: render-template.mjs <TemplateId> <name> [--format=...] [remotion flags]");
  process.exit(1);
}
const formatArg = rest.find((a) => a.startsWith("--format="));
const stillsArg = rest.find((a) => a.startsWith("--stills="));
const passthrough = rest.filter((a) => a !== formatArg && a !== stillsArg);
const stills = stillsArg ? Number(stillsArg.slice("--stills=".length)) : 0;
if (!Number.isInteger(stills) || stills < 0) {
  console.error("--stills takes the number of stills, e.g. --stills=5");
  process.exit(1);
}
const formats = !formatArg
  ? Object.keys(FORMATS)
  : formatArg === "--format=none"
    ? []
    : formatArg.slice("--format=".length).split(",");
for (const f of formats) {
  if (!(f in FORMATS)) {
    console.error(`unknown format "${f}"; use ${Object.keys(FORMATS).join(", ")}`);
    process.exit(1);
  }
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
const concurrency = process.env.FRAMEKIT_RENDER_CONCURRENCY;
for (const f of formats) {
  const out = join(outDir, `${name}-${f}.mp4`);
  remotion([
    "render",
    bundleDir,
    `${id}-${FORMATS[f]}`,
    out,
    ...(concurrency ? [`--concurrency=${concurrency}`] : []),
    ...passthrough,
  ]);
  console.log(`\n✓ ${out}`);
}
// Stills take the props flags only (frame ranges and codecs are for videos).
const stillFlags = passthrough.filter((a) => a.startsWith("--props="));
for (let i = 0; i < stills; i++) {
  const out = join(outDir, `${name}-still-${i + 1}.png`);
  remotion(["still", bundleDir, `${id}-Stills`, out, `--frame=${i}`, ...stillFlags]);
  console.log(`\n✓ ${out}`);
}
