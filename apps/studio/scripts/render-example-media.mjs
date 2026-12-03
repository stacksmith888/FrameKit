// Renders what the docs gallery shows before a Player loads, for each example in
// src/examples/catalog.ts. Committed (re-run after changing an example):
//   - a poster still per size, at the example's posterSeconds, half size, WebP:
//     apps/docs/public/examples/posters/<id>-<size>.webp
//   - a short silent preview clip (the catalog's `preview` seconds) in the size the gallery card
//     shows (landscape when the example has it, otherwise its first size), half
//     size, low bitrate, played when a gallery card is hovered or focused:
//     apps/docs/public/examples/previews/<id>.mp4 (kept under 2 MB; the script fails otherwise)
//   - for batch examples, a poster of each of the first three rows' videos:
//     apps/docs/public/examples/posters/<id>-sample-<1..3>.webp
//
//   pnpm --filter @framekit/studio examples:media                  # every example
//   pnpm --filter @framekit/studio examples:media channel-intro    # only these ids
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compositionId, EXAMPLE_FPS, examplePath, EXAMPLES } from "../src/examples/catalog.ts";
import { readRows } from "./batch/core.mjs";
import { syncExampleData } from "./example-data.mjs";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = resolve(studio, "../docs/public/examples");
const MAX_PREVIEW_BYTES = 2 * 1024 * 1024;

function remotion(args) {
  const res = spawnSync("pnpm", ["exec", "remotion", ...args], {
    cwd: studio,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const picked = EXAMPLES.filter((e) => only.length === 0 || only.includes(e.id));
if (picked.length === 0) {
  console.error(`no example matches ${only.join(", ")}`);
  process.exit(1);
}

/** Examples that call an API render with their offlineProps (a recorded response). */
function propsFlag(e) {
  if (!e.offlineProps) return [];
  const sample = JSON.parse(
    readFileSync(join(studio, "src/examples", examplePath(e), "props.json"), "utf8"),
  );
  const file = join(tmpdir(), `framekit-example-${e.id}-props.json`);
  writeFileSync(file, JSON.stringify({ ...sample, ...e.offlineProps }));
  return [`--props=${file}`];
}

syncExampleData();
const bundleDir = join(studio, "build");
remotion(["bundle", "--out-dir", bundleDir]);
mkdirSync(join(publicDir, "posters"), { recursive: true });
mkdirSync(join(publicDir, "previews"), { recursive: true });

for (const e of picked) {
  for (const size of e.sizes) {
    remotion([
      "still",
      bundleDir,
      compositionId(e.id, size),
      join(publicDir, "posters", `${e.id}-${size}.webp`),
      `--frame=${Math.round(e.posterSeconds * EXAMPLE_FPS)}`,
      "--image-format=webp",
      "--scale=0.5",
      ...propsFlag(e),
    ]);
  }
  if (e.batch) {
    const dir = join(studio, "src/examples", examplePath(e));
    const { batch } = await import(pathToFileURL(join(dir, "batch.ts")).href);
    const sample = JSON.parse(readFileSync(join(dir, "props.json"), "utf8"));
    const rows = readRows(join(dir, e.batch.rows)).slice(0, 3);
    rows.forEach((raw, i) => {
      const file = join(tmpdir(), `framekit-example-${e.id}-sample-${i + 1}.json`);
      writeFileSync(file, JSON.stringify({ ...sample, ...batch.props(batch.row.parse(raw)) }));
      remotion([
        "still",
        bundleDir,
        compositionId(e.id, e.sizes[0]),
        join(publicDir, "posters", `${e.id}-sample-${i + 1}.webp`),
        `--frame=${Math.round(e.posterSeconds * EXAMPLE_FPS)}`,
        "--image-format=webp",
        "--scale=0.5",
        `--props=${file}`,
      ]);
    });
  }
  const preview = join(publicDir, "previews", `${e.id}.mp4`);
  const [from, to] = e.preview.map((s) => Math.round(s * EXAMPLE_FPS));
  remotion([
    "render",
    bundleDir,
    compositionId(e.id, e.sizes.includes("landscape") ? "landscape" : e.sizes[0]),
    preview,
    `--frames=${from}-${to - 1}`,
    "--scale=0.5",
    "--codec=h264",
    "--crf=26",
    "--muted",
    ...propsFlag(e),
  ]);
  const bytes = statSync(preview).size;
  console.log(`\n✓ ${e.id}: preview ${(bytes / 1024).toFixed(0)} kB`);
  if (bytes > MAX_PREVIEW_BYTES) {
    console.error(`${preview} is over 2 MB: shorten its preview range in catalog.ts`);
    process.exit(1);
  }
}
