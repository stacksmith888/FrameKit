// Builds the automation bundle: build-automation/ (a Remotion bundle: index.html and the compiled
// scripts) with the templates @framekit/cli renders, from src/automation/index.tsx. One bundle
// for all of them, so the code they share ships once. @framekit/cli copies it into its package
// when it is built. No source maps: they would only make the package bigger.
//
//   pnpm --filter @framekit/studio build:automation
import { rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { enableTailwind } from "@remotion/tailwind-v4";

const studio = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(studio, "build-automation");

rmSync(out, { recursive: true, force: true, maxRetries: 5 });
const started = Date.now();
await bundle({
  entryPoint: join(studio, "src/automation/index.tsx"),
  outDir: out,
  rootDir: studio,
  publicDir: join(studio, "public"),
  enableCaching: false,
  // Not minified: that triples the build time to save a third of the package. The template
  // source is public anyway.
  webpackOverride: (config) => enableTailwind({ ...config, devtool: false }),
});
console.log(`build-automation in ${((Date.now() - started) / 1000).toFixed(1)} s`);
