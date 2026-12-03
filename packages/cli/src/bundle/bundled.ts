// The video templates ship inside @framekit/cli: templates/<slug>/ (a Remotion bundle, copied
// from the studio's build-automation/ by scripts/copy-templates.mjs). Nothing is downloaded and
// no key is needed.
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BUNDLE_VERSIONS, type BundleSlug } from "./versions.js";

/** The package's templates folder (from src/bundle or dist/bundle, two levels up). */
export const TEMPLATES_DIR = fileURLToPath(new URL("../../templates/", import.meta.url));

export type BundledTemplate = { dir: string; id: string };

/** The bundled template for `slug`. Throws if this build of the CLI has none. */
export function bundledTemplate(slug: BundleSlug, root: string = TEMPLATES_DIR): BundledTemplate {
  const dir = path.join(root, slug);
  if (!existsSync(path.join(dir, "index.html"))) {
    throw new Error(
      `This build of @framekit/cli has no ${slug} template (${dir}). Build it with ` +
        "`pnpm --filter @framekit/studio build:automation && pnpm build:cli`, " +
        "or pass --bundle <dir>.",
    );
  }
  return { dir, id: `${slug}@${BUNDLE_VERSIONS[slug]}` };
}
