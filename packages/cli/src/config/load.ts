// Reads .framekit.json, applies overrides (CLI flags, Action inputs), validates, and loads the
// logo as a data URL (so the render needs no file server and the logo never leaves the machine).
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { brandConfigSchema, type BrandConfig, type BrandConfigInput } from "./schema.js";

export const DEFAULT_CONFIG_FILE = ".framekit.json";
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const LOGO_TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

export class ConfigError extends Error {
  override name = "ConfigError";
}

export type LoadedConfig = {
  config: BrandConfig;
  /** The file read, if any. */
  file?: string;
  /** The logo as a data URL. */
  logo?: string;
};

export type LoadConfigOptions = {
  /** Repository root: the config path and the logo path are relative to it. */
  root: string;
  /** Config file; defaults to .framekit.json (which may be absent). */
  configPath?: string;
  /** Values that win over the file's (from flags or Action inputs). */
  overrides?: Partial<BrandConfigInput>;
};

async function readJson(file: string, required: boolean): Promise<unknown> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT" && !required) return undefined;
    throw new ConfigError(`Cannot read ${file}: ${(err as Error).message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (err) {
    throw new ConfigError(`${file} is not valid JSON: ${(err as Error).message}`);
  }
}

const defined = <T extends object>(o: T) =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => v !== undefined && v !== ""),
  ) as Partial<T>;

/** The file's values, then the overrides, validated. */
export function mergeConfig(file: unknown, overrides: Partial<BrandConfigInput> = {}): BrandConfig {
  const base = (file ?? {}) as Partial<BrandConfigInput>;
  if (typeof base !== "object" || Array.isArray(base)) {
    throw new ConfigError("The config must be a JSON object.");
  }
  const o = defined(overrides);
  const merged = {
    ...base,
    ...o,
    ...(base.outro || o.outro ? { outro: { ...base.outro, ...defined(o.outro ?? {}) } } : {}),
  };
  const result = brandConfigSchema.safeParse(merged);
  if (!result.success) {
    throw new ConfigError(`Invalid brand config:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Reads a logo inside `root` as a data URL. */
export async function loadLogo(root: string, logo: string): Promise<string> {
  const abs = path.resolve(root, logo);
  const rel = path.relative(path.resolve(root), abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new ConfigError(`logo must be inside the repository (got ${logo}).`);
  }
  const type = LOGO_TYPES[path.extname(abs).toLowerCase()];
  if (!type) {
    throw new ConfigError(`logo must be SVG, PNG, JPEG or WebP (got ${path.basename(abs)}).`);
  }
  let size: number;
  try {
    const s = await stat(abs);
    if (!s.isFile()) throw new Error("not a file");
    size = s.size;
  } catch {
    throw new ConfigError(`logo not found: ${logo} (paths are relative to the repository root).`);
  }
  // A symlink may not lead out of the repository either.
  const real = path.relative(await realpath(root), await realpath(abs));
  if (real.startsWith("..") || path.isAbsolute(real)) {
    throw new ConfigError(`logo must be inside the repository (${logo} links outside it).`);
  }
  if (size > MAX_LOGO_BYTES) {
    throw new ConfigError(`logo is ${(size / 1e6).toFixed(1)} MB; the limit is 2 MB.`);
  }
  return `data:${type};base64,${(await readFile(abs)).toString("base64")}`;
}

/** Loads the brand config of the repository at `root`. */
export async function loadConfig({
  root,
  configPath,
  overrides,
}: LoadConfigOptions): Promise<LoadedConfig> {
  const file = path.resolve(root, configPath || DEFAULT_CONFIG_FILE);
  const json = await readJson(file, Boolean(configPath));
  const config = mergeConfig(json, overrides);
  const logo = config.logo ? await loadLogo(root, config.logo) : undefined;
  return {
    config,
    ...(json !== undefined ? { file } : {}),
    ...(logo ? { logo } : {}),
  };
}
