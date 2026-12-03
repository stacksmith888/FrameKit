// Renders examples from the gallery (src/examples/catalog.ts) to <repo>/out/examples/.
//
//   node scripts/render-examples.mjs [id ...] [--category=<id>] [--all-sizes] [remotion flags]
//
//   pnpm examples:render channel-intro                    # out/examples/channel-intro-landscape.mp4
//   pnpm examples:render kinetic-quote --all-sizes        # vertical and landscape
//   pnpm examples:render --category=data-viz --frames=0-59   # a 2-second clip of each, as CI does
//   pnpm examples:render event-countdown --props=./my-props.json
//
// No ids and no --category: every example. The first size is the default; --all-sizes renders
// each size it has. The project is bundled once; other flags go to `remotion render` unchanged.
// The catalog is read with Node's TypeScript type stripping (Node 22.18 or later).
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compositionId, EXAMPLES } from "../src/examples/catalog.ts";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(studio, "../../out/examples");

const args = process.argv.slice(2);
const category = args.find((a) => a.startsWith("--category="))?.slice("--category=".length);
const allSizes = args.includes("--all-sizes");
const ids = args.filter((a) => !a.startsWith("--"));
const passthrough = args.filter(
  (a) => a.startsWith("--") && !a.startsWith("--category=") && a !== "--all-sizes",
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
      ...passthrough,
    ]);
    console.log(`\n✓ ${out}`);
  }
}
