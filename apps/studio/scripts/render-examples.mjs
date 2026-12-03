// Renders examples from the gallery (src/examples/catalog.ts) to <repo>/out/examples/.
//
//   node scripts/render-examples.mjs [id ...] [--category=<id>] [--all-sizes] [remotion flags]
//
//   pnpm examples:render channel-intro                    # out/examples/channel-intro-landscape.mp4
//   pnpm examples:render kinetic-quote --all-sizes        # vertical and landscape
//   pnpm examples:render --category=data-viz --frames=0-59 --offline   # 2 s of each, as CI does
//   pnpm examples:render event-countdown --props=./my-props.json
//
// No ids and no --category: every example. The first size is the default; --all-sizes renders
// each size it has. The project is bundled once; other flags go to `remotion render` unchanged.
// --offline renders with the catalog's offlineProps (e.g. the weather example's recorded
// forecast instead of the live API), as CI does; ignored for an example when --props is given.
// The catalog is read with Node's TypeScript type stripping (Node 22.18 or later).
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compositionId, examplePath, EXAMPLES } from "../src/examples/catalog.ts";
import { syncExampleData } from "./example-data.mjs";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(studio, "../../out/examples");

const args = process.argv.slice(2);
const category = args.find((a) => a.startsWith("--category="))?.slice("--category=".length);
const allSizes = args.includes("--all-sizes");
const offline = args.includes("--offline");
const ids = args.filter((a) => !a.startsWith("--"));
const passthrough = args.filter(
  (a) =>
    a.startsWith("--") && !a.startsWith("--category=") && a !== "--all-sizes" && a !== "--offline",
);

const unknown = ids.filter((id) => !EXAMPLES.some((e) => e.id === id));
if (unknown.length > 0) {
  console.error(
    `unknown example(s): ${unknown.join(", ")}. Known: ${EXAMPLES.map((e) => e.id).join(", ")}`,
  );
  process.exit(1);
}
const picked = EXAMPLES.filter(
  (e) => (ids.length === 0 || ids.includes(e.id)) && (!category || e.category === category),
);
if (picked.length === 0) {
  console.error(`no examples match${category ? ` --category=${category}` : ""}`);
  process.exit(1);
}

function remotion(cmd) {
  const res = spawnSync("pnpm", ["exec", "remotion", ...cmd], {
    cwd: studio,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

/** --props=<file> with props.json and the example's offlineProps, or nothing to change. */
function offlineFlag(e) {
  if (!offline || !e.offlineProps || passthrough.some((a) => a.startsWith("--props"))) return [];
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
mkdirSync(outDir, { recursive: true });
const concurrency = process.env.FRAMEKIT_RENDER_CONCURRENCY;
for (const e of picked) {
  for (const size of allSizes ? e.sizes : e.sizes.slice(0, 1)) {
    const id = compositionId(e.id, size);
    const out = join(outDir, `${id}.mp4`);
    remotion([
      "render",
      bundleDir,
      id,
      out,
      ...(concurrency ? [`--concurrency=${concurrency}`] : []),
      ...offlineFlag(e),
      ...passthrough,
    ]);
    console.log(`\n✓ ${out}`);
  }
}
