/**
 * Packs the template bundles FrameKit Automation renders (built by the studio into
 * apps/studio/build-automation/<slug>/, see its scripts/build-automation.mjs) into
 * .registry/pro-out/bundles/<slug>@<version>.tgz, with manifest.json holding each file's SHA-256.
 * Served only to licenses that include templates (GET /api/pro/bundles/<slug>@<version>.tgz).
 * Never in public/.
 *
 * `pnpm build` builds the studio first. In development, missing bundles are skipped with a
 * warning (the route then answers 503); build them with
 * `pnpm --filter @framekit/studio build:automation`.
 * Run: pnpm gen:bundles (part of `dev` and `build`).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { BUNDLE_VERSIONS } from "@framekit/studio/automation/versions";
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

export function buildBundles(): { manifest: BundleManifest; missing: string[] } {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const manifest: BundleManifest = {};
  const missing: string[] = [];
  for (const [slug, version] of Object.entries(BUNDLE_VERSIONS)) {
    const dir = join(source, slug);
    if (!existsSync(join(dir, "index.html"))) {
      missing.push(slug);
      continue;
    }
    const entries: TarEntry[] = files(dir).map((f) => ({
      path: f,
      data: readFileSync(join(dir, f)),
    }));
    const archive = tarGz(entries);
    const id = `${slug}@${version}`;
    writeFileSync(join(out, `${id}.tgz`), archive);
    manifest[id] = {
      sha256: createHash("sha256").update(archive).digest("hex"),
      bytes: archive.length,
    };
  }
  writeFileSync(join(out, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  return { manifest, missing };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { manifest, missing } = buildBundles();
  for (const [id, { bytes }] of Object.entries(manifest)) {
    console.log(`bundles: ${id}.tgz, ${(bytes / 1e6).toFixed(1)} MB -> .registry/pro-out/bundles`);
  }
  if (missing.length) {
    console.warn(
      `bundles: not built yet: ${missing.join(", ")} (pnpm --filter @framekit/studio build:automation)`,
    );
  }
}
