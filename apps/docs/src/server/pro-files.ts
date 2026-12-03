import "server-only";
// Pro files the server hands out to license holders. They are generated at build time into
// .registry/pro-out (never public/, never imported by client code) and read from disk on request.
//   r/<name>.json                         Pro registry items (scripts/build-registry.ts)
//   downloads/framekit-templates.zip      Templates download (scripts/build-downloads.ts)
//   bundles/<slug>@<version>.tgz          Automation template bundles, with bundles/manifest.json
//                                         (scripts/build-bundles.ts)
// next.config.ts traces this folder into the server output for the routes that read it.
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

let dir: string | null = null;

/** Tests: read Pro files from another folder. */
export function setProFilesDirForTests(path: string | null): void {
  dir = path;
}

const root = () => dir ?? resolve(/*turbopackIgnore: true*/ process.cwd(), ".registry/pro-out");

/** Registry item names are slugs: nothing that could walk out of the folder. */
export const REGISTRY_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function read(path: string): Promise<Buffer | null> {
  try {
    return await readFile(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** The JSON of a Pro registry item (or "registry" for the index), or null if there is none. */
export async function readProRegistryItem(name: string): Promise<string | null> {
  if (!REGISTRY_NAME.test(name)) return null;
  const file = await read(join(root(), "r", `${name}.json`));
  return file ? file.toString("utf8") : null;
}

export const TEMPLATES_ZIP = "framekit-templates.zip";

export async function readTemplatesZip(): Promise<Buffer | null> {
  return read(join(root(), "downloads", TEMPLATES_ZIP));
}

/** `<slug>@<major.minor.patch>.tgz`: a template bundle's file name. */
export const BUNDLE_FILE = /^([a-z0-9]+(?:-[a-z0-9]+)*)@(\d{1,4}\.\d{1,4}\.\d{1,4})\.tgz$/;

export type BundleInfo = { id: string; sha256: string; bytes: number };

/** Every bundle the build made, by id (`<slug>@<version>`). */
export async function readBundleManifest(): Promise<Map<string, BundleInfo>> {
  const file = await read(join(root(), "bundles", "manifest.json"));
  if (!file) return new Map();
  const manifest = JSON.parse(file.toString("utf8")) as Record<
    string,
    { sha256: string; bytes: number }
  >;
  return new Map(Object.entries(manifest).map(([id, info]) => [id, { id, ...info }]));
}

/** A bundle's archive (id from the manifest, so never a path from the request). */
export async function readBundle(id: string): Promise<Buffer | null> {
  return read(join(root(), "bundles", `${id}.tgz`));
}
