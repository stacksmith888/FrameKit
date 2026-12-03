// Bundle delivery: checksum mismatch, revoked key, FrameKit down, retries and the cache.
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Logger } from "../log.js";
import { BundleError, cachedBundle, ensureBundle } from "./download.js";

const SERVER_TAR = new URL("../../../../apps/docs/src/server/tar.ts", import.meta.url).href;
const { tarGz } = (await import(SERVER_TAR)) as {
  tarGz: (entries: { path: string; data: Buffer | string }[]) => Buffer;
};

const KEY = `fk_live_${"a".repeat(10)}${"B".repeat(32)}`;
const API = "https://framekit.test";
const ID = "changelog@1.0.0";
const BUNDLE = tarGz([
  { path: "index.html", data: "<html>bundle</html>" },
  { path: "bundle.js", data: "console.log(1)" },
]);
const SHA = createHash("sha256").update(BUNDLE).digest("hex");

let cache: string;
let env: NodeJS.ProcessEnv;
let warnings: string[];
const log: Logger = {
  info: () => {},
  warn: (m) => warnings.push(m),
  error: () => {},
  progress: () => {},
};
beforeEach(() => {
  cache = mkdtempSync(path.join(os.tmpdir(), "framekit-bundles-"));
  env = { FRAMEKIT_CACHE_DIR: cache };
  warnings = [];
});
afterEach(() => rmSync(cache, { recursive: true, force: true }));

type Reply = Response | Error | (() => Response);
/** A fake FrameKit answering each request with the next reply, and recording the requests. */
function server(...replies: Reply[]) {
  const calls: { url: string; headers: Record<string, string> }[] = [];
  const fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: init.headers as Record<string, string> });
    const reply = replies.shift() ?? replies.at(-1);
    if (!reply) throw new Error("no reply");
    if (reply instanceof Error) throw reply;
    return typeof reply === "function" ? reply() : reply;
  }) as unknown as typeof globalThis.fetch;
  return { fetch, calls };
}
const ok = (data = BUNDLE, sha = SHA) =>
  new Response(new Uint8Array(data), { headers: { "x-framekit-sha256": sha } });
const json = (status: number, body: unknown) => () =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const down = () => new TypeError("fetch failed");

const get = (fetch: typeof globalThis.fetch, key = KEY) =>
  ensureBundle({ slug: "changelog", key, api: API, log, env, fetch, sleep: async () => {} });

describe("ensureBundle", () => {
  it("downloads, checks and caches the bundle, then reuses it on 304", async () => {
    const first = server(ok());
    const got = await get(first.fetch);
    expect(got).toMatchObject({ id: ID, sha256: SHA, source: "download" });
    expect(first.calls[0]!.url).toBe(`${API}/api/pro/bundles/${ID}.tgz`);
    expect(first.calls[0]!.headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(first.calls[0]!.headers["If-None-Match"]).toBeUndefined();
    expect(readFileSync(path.join(got.dir, "index.html"), "utf8")).toBe("<html>bundle</html>");

    const again = server(new Response(null, { status: 304 }));
    expect(await get(again.fetch)).toMatchObject({ dir: got.dir, source: "cache" });
    expect(again.calls[0]!.headers["If-None-Match"]).toBe(`"${SHA}"`);
  });

  it("never unpacks a download that does not match its checksum", async () => {
    const s = server(ok(BUNDLE, "0".repeat(64)));
    const err = await get(s.fetch).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(BundleError);
    expect(err).toMatchObject({ code: "checksum" });
    expect(s.calls).toHaveLength(4); // the first try and 3 retries
    expect(cachedBundle(ID, env)).toBeUndefined();
    expect(existsSync(path.join(cache, "bundles", ID))).toBe(false);
  });

  it("refuses a download without a checksum", async () => {
    const s = server(new Response(new Uint8Array(BUNDLE)));
    await expect(get(s.fetch)).rejects.toMatchObject({ code: "checksum" });
  });

  it("fails at once on a revoked key, even with a cached copy", async () => {
    await get(server(ok()).fetch);
    const s = server(
      json(403, { error: "license_revoked", message: "This license key was revoked (refund)." }),
    );
    await expect(get(s.fetch)).rejects.toMatchObject({
      code: "revoked",
      message: "This license key was revoked (refund).",
    });
    expect(s.calls).toHaveLength(1);
  });

  it.each([
    [401, { error: "invalid_license_key" }, "invalid_key"],
    [403, { error: "not_in_plan", message: "Upgrade at /pricing." }, "not_in_plan"],
    [404, { error: "not_found", message: "Update @framekit/cli." }, "not_found"],
  ] as const)("fails at once on %i %j", async (status, body, code) => {
    const s = server(json(status, body));
    await expect(get(s.fetch)).rejects.toMatchObject({ code });
    expect(s.calls).toHaveLength(1);
  });

  it("retries while FrameKit is down, then reports it unavailable", async () => {
    const s = server(down(), json(503, {}), json(502, {}), down());
    await expect(get(s.fetch)).rejects.toMatchObject({
      code: "unavailable",
      message: expect.stringMatching(/could not be reached.*after 4 attempts/),
    });
    expect(s.calls).toHaveLength(4);
  });

  it("recovers when a retry succeeds", async () => {
    const s = server(down(), json(503, {}), ok());
    expect(await get(s.fetch)).toMatchObject({ source: "download" });
    expect(s.calls).toHaveLength(3);
  });

  it("falls back to the cached copy while FrameKit is down, with a warning", async () => {
    const { dir } = await get(server(ok()).fetch);
    const s = server(down());
    expect(await get(s.fetch)).toMatchObject({ dir, source: "offline" });
    expect(warnings.join("\n")).toMatch(/Using the cached changelog@1\.0\.0 template/);
  });

  it("waits longer between retries, and as long as Retry-After asks", async () => {
    const waits: number[] = [];
    const s = server(
      () => new Response("{}", { status: 429, headers: { "retry-after": "5" } }),
      down(),
      down(),
      ok(),
    );
    await ensureBundle({
      slug: "changelog",
      key: KEY,
      api: API,
      log,
      env,
      fetch: s.fetch,
      sleep: async (ms) => void waits.push(ms),
    });
    expect(waits).toEqual([5000, 10000, 20000]);
  });

  it("needs a well-formed key and the API address before any request", async () => {
    const s = server(ok());
    await expect(get(s.fetch, "")).rejects.toMatchObject({ code: "missing_key" });
    await expect(get(s.fetch, "sk_live_x")).rejects.toMatchObject({ code: "invalid_key" });
    await expect(
      ensureBundle({ slug: "changelog", key: KEY, api: undefined, log, env, fetch: s.fetch }),
    ).rejects.toMatchObject({ code: "no_api" });
    expect(s.calls).toHaveLength(0);
  });

  it("does not put the key in errors", async () => {
    const s = server(new TypeError(`connect failed ${KEY}`));
    const err = (await get(s.fetch).catch((e: Error) => e)) as Error;
    expect(err.message).not.toContain(KEY);
  });
});
