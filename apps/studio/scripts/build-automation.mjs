// Builds the template bundles FrameKit Automation renders, one per template in
// src/automation/versions.ts: build-automation/<slug>/ (a Remotion bundle: index.html and the
// compiled scripts). @framekit/cli copies them into its package when it is built. No source
// maps: they would only make the package bigger.
//
//   pnpm --filter @framekit/studio build:automation
import { readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { enableTailwind } from "@remotion/tailwind-v4";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(studio, "build-automation");
const slugs = [
  ...readFileSync(join(studio, "src/automation/versions.ts"), "utf8").matchAll(
    /^\s+"?([a-z-]+)"?: "\d+\.\d+\.\d+",$/gm,
  ),
].map((m) => m[1]);
if (slugs.length === 0) throw new Error("no bundles in src/automation/versions.ts");

rmSync(out, { recursive: true, force: true, maxRetries: 5 });
for (const slug of slugs) {
  const started = Date.now();
  await bundle({
    entryPoint: join(studio, `src/automation/${slug}.tsx`),
    outDir: join(out, slug),
    rootDir: studio,
    publicDir: join(studio, "public"),
    enableCaching: false,
    // Not minified: that triples the build time (about 2 minutes) to save 1.4 MB of a 4 MB
    // package. The template source is public anyway.
    webpackOverride: (config) => enableTailwind({ ...config, devtool: false }),
  });
  console.log(`build-automation/${slug} in ${((Date.now() - started) / 1000).toFixed(1)} s`);
}
