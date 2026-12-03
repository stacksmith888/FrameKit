// Copies the automation bundle (apps/studio/build-automation/, built by the studio's
// `build:automation`: one Remotion bundle with every template in src/bundle/versions.ts) into
// templates/, which the package publishes, with the FrameKit license the templates are under
// (packages/kit/LICENSE.md) as templates/LICENSE.md.
//
//   node scripts/copy-templates.mjs            copy it if it is built; warn if not
//   node scripts/copy-templates.mjs --require  fail if it is not built (prepack)
import { copyFileSync, cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const cli = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(cli, "../../apps/studio/build-automation");
const out = join(cli, "templates");
const HOW = "pnpm --filter @framekit/studio build:automation";

const built = existsSync(join(source, "index.html"));
if (!built && process.argv.includes("--require")) {
  console.error(`copy-templates: the templates are not built. Run ${HOW}.`);
  process.exit(1);
}

rmSync(out, { recursive: true, force: true, maxRetries: 5 });
if (built) {
  cpSync(source, out, { recursive: true, filter: (file) => !file.endsWith(".map") });
  copyFileSync(resolve(cli, "../kit/LICENSE.md"), join(out, "LICENSE.md"));
  console.log("copy-templates: templates/");
} else {
  console.warn(
    `copy-templates: the templates are not built yet, so this CLI cannot render (${HOW})`,
  );
}
