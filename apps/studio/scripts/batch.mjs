// Renders one video per row of a personalized example's data file.
//
//   pnpm examples:batch <example-id> [--limit N] [--concurrency N] [--force]
//
//   pnpm examples:batch year-in-review-batch --limit 10
//
// Bundles the studio once, then for each row: validates it with the example's Zod row schema
// (batch.ts), selects the composition with the row's props and renders it to
// out/<example-id>/<slug>.mp4. Videos that exist are skipped (--force renders them again); a
// row that fails is reported and the batch carries on. out/<example-id>/manifest.json lists
// every row: id, file, duration, status (rendered, skipped, invalid, failed) and error.
// --concurrency is how many videos render at the same time (default 1); each gets an equal
// share of the CPU cores.
//
// Rendering many videos is automation under Remotion's license: free for individuals and
// companies of up to 3 people; larger companies need a Remotion Company License
// (https://remotion.dev/pricing).
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compositionId, EXAMPLES, examplePath } from "../src/examples/catalog.ts";
import { readRows, runBatch } from "./batch/core.mjs";
import { syncExampleData } from "./example-data.mjs";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repo = resolve(studio, "../..");

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (i < 0) return undefined;
  return args[i].includes("=") ? args[i].split("=")[1] : args[i + 1];
};
const id = args.find(
  (a, i) => !a.startsWith("--") && !["--limit", "--concurrency"].includes(args[i - 1]),
);
const batchExamples = EXAMPLES.filter((e) => e.batch);
const example = batchExamples.find((e) => e.id === id);
if (!example) {
  console.error(
    `usage: pnpm examples:batch <example-id> [--limit N] [--concurrency N] [--force]\n` +
      `examples with a batch: ${batchExamples.map((e) => e.id).join(", ")}`,
  );
  process.exit(1);
}
const limit = flag("limit") ? Number(flag("limit")) : Infinity;
const concurrency = Math.max(1, Number(flag("concurrency") ?? 1));
const force = args.includes("--force");
if (!(limit > 0) || !Number.isFinite(concurrency)) {
  console.error("--limit and --concurrency take a positive number");
  process.exit(1);
}

const dir = join(studio, "src/examples", examplePath(example));
const { batch } = await import(pathToFileURL(join(dir, "batch.ts")).href);
const baseProps = JSON.parse(readFileSync(join(dir, "props.json"), "utf8"));
const rows = readRows(join(dir, example.batch.rows)).slice(0, limit);
const outDir = join(repo, "out", example.id);

console.log(`Bundling the studio…`);
syncExampleData();
const bundleDir = join(studio, "build");
const bundled = spawnSync("pnpm", ["exec", "remotion", "bundle", "--out-dir", bundleDir], {
  cwd: studio,
  stdio: "inherit",
  shell: process.platform === "win32",
});
if (bundled.status !== 0) process.exit(bundled.status ?? 1);

const { openBrowser, renderMedia, selectComposition } = await import("@remotion/renderer");
const browser = await openBrowser("chrome");
const threads = Math.max(1, Math.floor(availableParallelism() / concurrency));
const comp = compositionId(example.id, example.sizes[0]);

console.log(`Rendering ${rows.length} video(s) of ${example.id} to ${outDir}`);
const manifest = await runBatch({
  rows,
  batch,
  baseProps,
  outDir,
  force,
  concurrency,
  log: (line) => console.log(line),
  render: async ({ props, file }) => {
    const composition = await selectComposition({
      serveUrl: bundleDir,
      id: comp,
      inputProps: props,
      puppeteerInstance: browser,
    });
    await renderMedia({
      composition,
      serveUrl: bundleDir,
      codec: "h264",
      outputLocation: file,
      inputProps: props,
      puppeteerInstance: browser,
      concurrency: threads,
      overwrite: true,
    });
    return { durationSeconds: composition.durationInFrames / composition.fps };
  },
});
await browser.close({ silent: true });

const s = manifest.summary;
console.log(
  `\n${s.rendered} rendered, ${s.skipped} skipped, ${s.invalid} invalid, ${s.failed} failed ` +
    `(${s.rows} rows) in ${s.totalSeconds} s` +
    (s.averageSecondsPerVideo != null
      ? `, ${s.averageSecondsPerVideo} s per video on average`
      : "") +
    `\nmanifest: ${join(outDir, "manifest.json")}`,
);
process.exit(s.failed > 0 || s.invalid > 0 ? 1 : 0);
