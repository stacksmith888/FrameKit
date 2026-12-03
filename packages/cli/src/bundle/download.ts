// Gets a Pro template bundle: GET <api>/api/pro/bundles/<slug>@<version>.tgz with the license
// key, checked against the SHA-256 the server sends, unpacked into the cache and reused (the
// server answers 304 while the cached copy is current; the key is still checked every time).
//
// Failure policy (FrameKit's outage must never break a buyer's release job):
//  - a missing, invalid or revoked key, or a plan without templates: fails with what to do;
//  - FrameKit unreachable, 5xx or 429: 3 retries with backoff, then the cached copy if there is
//    one (with a warning), else BundleError "unavailable", which the CLI reports as skipped;
//  - a checksum mismatch counts as a failed attempt; never unpacked.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LICENSE_KEY } from "../license.js";
import type { Logger } from "../log.js";
import { cacheDir } from "../render/browser.js";
import { unpackTarGz } from "./tar.js";
import { BUNDLE_VERSIONS, type BundleSlug } from "./versions.js";

export const MAX_BUNDLE_BYTES = 200 * 1024 * 1024;
const META = ".framekit-bundle.json";

export type BundleErrorCode =
  | "missing_key"
  | "invalid_key"
  | "revoked"
  | "not_in_plan"
  | "not_found"
  | "no_api"
  | "checksum"
  | "unavailable";

export class BundleError extends Error {
  override name = "BundleError";
  constructor(
    message: string,
    readonly code: BundleErrorCode,
  ) {
    super(message);
  }
}

export type EnsureBundleOptions = {
  slug: BundleSlug;
  key: string | undefined;
  /** FrameKit's API root. */
  api: string | undefined;
  log: Logger;
  env?: NodeJS.ProcessEnv;
  fetch?: typeof fetch;
  /** Retries after the first attempt. */
  retries?: number;
  /** Waits between attempts (tests pass a no-op). */
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
};

export type BundleResult = {
  dir: string;
  id: string;
  sha256: string;
  /** download: fetched now; cache: confirmed current; offline: FrameKit unreachable, cached copy. */
  source: "download" | "cache" | "offline";
};

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function bundleCacheDir(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(cacheDir(env), "bundles");
}

/** The cached copy of a bundle, if a complete one is there. */
export function cachedBundle(
  id: string,
  env: NodeJS.ProcessEnv = process.env,
): { dir: string; sha256: string } | undefined {
  const dir = path.join(bundleCacheDir(env), id);
  try {
    const meta = JSON.parse(readFileSync(path.join(dir, META), "utf8")) as { sha256?: string };
    if (meta.sha256 && existsSync(path.join(dir, "index.html")))
      return { dir, sha256: meta.sha256 };
  } catch {
    // none, or incomplete
  }
  return undefined;
}

function install(data: Buffer, sha256: string, id: string, env: NodeJS.ProcessEnv): string {
  const root = bundleCacheDir(env);
  const dir = path.join(root, id);
  const tmp = `${dir}.tmp-${process.pid}-${Date.now()}`;
  mkdirSync(root, { recursive: true });
  try {
    unpackTarGz(data, tmp);
    if (!existsSync(path.join(tmp, "index.html"))) {
      throw new BundleError("The downloaded bundle has no index.html.", "unavailable");
    }
    writeFileSync(path.join(tmp, META), JSON.stringify({ id, sha256 }));
    rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
    renameSync(tmp, dir);
    return dir;
  } finally {
    rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
  }
}

async function serverMessage(res: Response): Promise<string | undefined> {
  try {
    const body = (await res.json()) as { error?: string; message?: string };
    return typeof body.message === "string" ? body.message.slice(0, 300) : undefined;
  } catch {
    return undefined;
  }
}

async function errorCode(res: Response): Promise<string | undefined> {
  try {
    return ((await res.clone().json()) as { error?: string }).error;
  } catch {
    return undefined;
  }
}

export async function ensureBundle(o: EnsureBundleOptions): Promise<BundleResult> {
  const env = o.env ?? process.env;
  const doFetch = o.fetch ?? fetch;
  const sleep = o.sleep ?? wait;
  const retries = o.retries ?? 3;
  const id = `${o.slug}@${BUNDLE_VERSIONS[o.slug]}`;

  const key = o.key?.trim();
  if (!key) {
    throw new BundleError(
      "FRAMEKIT_LICENSE_KEY is not set. Add your license key as a secret and pass it to the CLI.",
      "missing_key",
    );
  }
  if (!LICENSE_KEY.test(key)) {
    throw new BundleError(
      "FRAMEKIT_LICENSE_KEY does not look like a FrameKit key (fk_live_…). Copy it again from your account page.",
      "invalid_key",
    );
  }
  if (!o.api) {
    throw new BundleError(
      "FRAMEKIT_API_URL is not set, so the template cannot be downloaded.",
      "no_api",
    );
  }

  const cached = cachedBundle(id, env);
  const url = `${o.api}/api/pro/bundles/${id}.tgz`;
  let problem = "";
  let checksumFailed = false;
  let delay = 1000;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      o.log.info(`${problem}; retrying (${attempt}/${retries})…`);
      await sleep(delay);
      delay *= 2;
    }
    let res: Response;
    try {
      res = await doFetch(url, {
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: "application/gzip, application/json",
          ...(cached ? { "If-None-Match": `"${cached.sha256}"` } : {}),
        },
        signal: AbortSignal.timeout(o.timeoutMs ?? 120_000),
      });
    } catch (err) {
      problem = `FrameKit could not be reached (${(err as Error).name})`;
      continue;
    }

    if (res.status === 304 && cached) return { ...cached, id, source: "cache" };
    if (res.ok) {
      const expected = res.headers.get("x-framekit-sha256")?.toLowerCase();
      let data: Buffer;
      try {
        data = Buffer.from(await res.arrayBuffer());
      } catch (err) {
        problem = `The download was interrupted (${(err as Error).name})`;
        continue;
      }
      if (data.length > MAX_BUNDLE_BYTES) {
        throw new BundleError("The template bundle is larger than expected.", "unavailable");
      }
      const actual = createHash("sha256").update(data).digest("hex");
      if (!expected || actual !== expected) {
        checksumFailed = true;
        problem = "The download did not match its checksum";
        continue;
      }
      const dir = install(data, actual, id, env);
      return { dir, id, sha256: actual, source: "download" };
    }
    if (res.status === 401) {
      throw new BundleError(
        (await serverMessage(res)) ?? "FrameKit does not know this license key.",
        "invalid_key",
      );
    }
    if (res.status === 403) {
      const code = await errorCode(res);
      const message = await serverMessage(res);
      throw code === "not_in_plan"
        ? new BundleError(message ?? "Your plan does not include the templates.", "not_in_plan")
        : code === "license_revoked"
          ? new BundleError(message ?? "This license key was revoked.", "revoked")
          : new BundleError(message ?? "FrameKit refused this license key.", "invalid_key");
    }
    if (res.status === 404) {
      throw new BundleError(
        (await serverMessage(res)) ??
          `FrameKit has no ${id} template bundle. Update @framekit/cli.`,
        "not_found",
      );
    }
    if (res.status === 429 || res.status >= 500 || res.status === 304) {
      problem = `FrameKit answered ${res.status}`;
      const retryAfter = Number(res.headers.get("retry-after"));
      if (retryAfter > 0) delay = Math.min(retryAfter * 1000, 30_000);
      continue;
    }
    throw new BundleError(
      `FrameKit answered ${res.status} for the template bundle.`,
      "unavailable",
    );
  }

  if (cached) {
    o.log.warn(`${problem}. Using the cached ${id} template.`);
    return { ...cached, id, source: "offline" };
  }
  throw checksumFailed
    ? new BundleError(
        `The ${id} template download did not match its checksum ${retries + 1} times; it was not used.`,
        "checksum",
      )
    : new BundleError(`${problem}, after ${retries + 1} attempts.`, "unavailable");
}
