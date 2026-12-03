// Copies the template bundles the CLI renders (apps/studio/build-automation/<slug>/, built by the
// studio's `build:automation`) into templates/<slug>/, which the package publishes, with the
// FrameKit license they are under (packages/kit/LICENSE.md) as templates/LICENSE.md.
//
//   node scripts/copy-templates.mjs            copy what is built; warn about what is not
//   node scripts/copy-templates.mjs --require  fail if a template is not built (prepack)
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const cli = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(cli, "../../apps/studio/build-automation");
const out = join(cli, "templates");
const slugs = [
  ...readFileSync(join(cli, "src/bundle/versions.ts"), "utf8").matchAll(
    /^\s+"?([a-z-]+)"?: "\d+\.\d+\.\d+",$/gm,
  ),
].map((m) => m[1]);
if (slugs.length === 0) throw new Error("no templates in src/bundle/versions.ts");

const missing = slugs.filter((slug) => !existsSync(join(source, slug, "index.html")));
if (missing.length && process.argv.includes("--require")) {
  console.error(
    `copy-templates: not built: ${missing.join(", ")}. Run pnpm --filter @framekit/studio build:automation.`,
  );
  process.exit(1);
}

rmSync(out, { recursive: true, force: true, maxRetries: 5 });
for (const slug of slugs) {
  if (missing.includes(slug)) continue;
  cpSync(join(source, slug), join(out, slug), {
    recursive: true,
    filter: (file) => !file.endsWith(".map"),
  });
  console.log(`copy-templates: templates/${slug}`);
}
mkdirSync(out, { recursive: true });
copyFileSync(resolve(cli, "../kit/LICENSE.md"), join(out, "LICENSE.md"));
if (missing.length) {
  console.warn(
    `copy-templates: not built yet, so this CLI cannot render them: ${missing.join(", ")} ` +
      "(pnpm --filter @framekit/studio build:automation)",
  );
}
