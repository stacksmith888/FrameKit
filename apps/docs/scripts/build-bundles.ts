/**
 * Paid plans only (src/lib/plans.ts); without them it does nothing, since @framekit/cli ships the
 * templates. Packs the automation bundle (one Remotion bundle with every template, built by the
 * studio into apps/studio/build-automation/, see its scripts/build-automation.mjs) as
 * .registry/pro-out/bundles/<slug>@<version>.tgz for each template, with manifest.json holding
 * each file's SHA-256. Served only to licenses that include templates
 * (GET /api/pro/bundles/<slug>@<version>.tgz). Never in public/.
 *
 * `pnpm build` builds the studio first. In development, a missing bundle is skipped with a
 * warning (the route then answers 503); build it with
 * `pnpm --filter @framekit/studio build:automation`.
 * Run: pnpm gen:bundles (part of `dev` and `build`).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { BUNDLE_VERSIONS } from "@framekit/studio/automation/versions";
import { PAID_PLANS } from "../src/lib/plans";
import { tarGz, type TarEntry } from "../src/server/tar";

const docs = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(docs, "../studio/build-automation");
const out = join(docs, ".registry/pro-out/bundles");

export type BundleManifest = Record<string, { sha256: string; bytes: number }>;

function files(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(dir, join(d.parentPath, d.name)).split(sep).join("/"))
    .sort();
}

export function buildBundles(): { manifest: BundleManifest; built: boolean } {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const manifest: BundleManifest = {};
  const built = existsSync(join(source, "index.html"));
  if (built) {
    // One archive: every template is in the same bundle.
    const entries: TarEntry[] = files(source).map((f) => ({
      path: f,
      data: readFileSync(join(source, f)),
    }));
    const archive = tarGz(entries);
    const sha256 = createHash("sha256").update(archive).digest("hex");
    for (const [slug, version] of Object.entries(BUNDLE_VERSIONS)) {
      const id = `${slug}@${version}`;
      writeFileSync(join(out, `${id}.tgz`), archive);
      manifest[id] = { sha256, bytes: archive.length };
    }
  }
  writeFileSync(join(out, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return { manifest, built };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!PAID_PLANS) {
    rmSync(out, { recursive: true, force: true });
  } else {
    const { manifest, built } = buildBundles();
    for (const [id, { bytes }] of Object.entries(manifest)) {
      console.log(
        `bundles: ${id}.tgz, ${(bytes / 1e6).toFixed(1)} MB -> .registry/pro-out/bundles`,
      );
    }
    if (!built) {
      console.warn(
        "bundles: the automation bundle is not built yet (pnpm --filter @framekit/studio build:automation)",
      );
    }
  }
}
