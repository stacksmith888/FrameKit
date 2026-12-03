// Integration: purchase (signed mock webhook) → license email → Pro registry, downloads and
// license lookup with that key → refund → access refused. Plus GitHub seats and their limits.
import { mkdir, mkdtemp, readdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as downloadRoute } from "@/app/api/downloads/templates/route";
import { GET as bundleRoute } from "@/app/api/pro/bundles/[file]/route";
import { GET as licenseRoute } from "@/app/api/license/route";
import { POST as webhookRoute } from "@/app/api/webhooks/payments/route";
import { GET as registryRoute } from "@/app/r/pro/[name]/route";
import type { PaidTierId } from "@/lib/pricing";
import { openDb, setDbForTests, type Db } from "../db";
import { githubSeats, licenses, orders } from "../db/schema";
import { consoleSender, setEmailSenderForTests, type Email } from "../email";
import { GitHubUserNotFound, setGitHubAccessForTests, type GitHubAccess } from "../github";
import { setPaymentProviderForTests } from "../payments";
import { mockProvider, mockWebhook, type MockEvent } from "../payments/mock";
import { setProFilesDirForTests } from "../pro-files";
import { addSeat, listSeats, removeSeat, SeatError } from "./seats";

let db: Db;
let mailDir: string;
const github = {
  calls: [] as string[],
  failNext: null as Error | null,
};
const fakeGitHub: GitHubAccess = {
  configured: true,
  async grant(username, useTeam) {
    github.calls.push(`grant ${username}${useTeam ? " team" : ""}`);
    if (username === "ghost") throw new GitHubUserNotFound();
    if (github.failNext) {
      const e = github.failNext;
      github.failNext = null;
      throw e;
    }
    return username === "already" ? "active" : "invited";
  },
  async revoke(username, useTeam) {
    github.calls.push(`revoke ${username}${useTeam ? " team" : ""}`);
  },
};

const BUNDLE = Buffer.from("tgz-fake");
const BUNDLE_SHA = "a".repeat(64);
const KPI_ITEM = JSON.stringify({ name: "kpi-card", type: "registry:component", files: [] });

beforeAll(async () => {
  db = await openDb("pglite://memory");
  setDbForTests(db);
  setPaymentProviderForTests(mockProvider());
  setGitHubAccessForTests(fakeGitHub);
  const pro = await mkdtemp(join(tmpdir(), "framekit-pro-"));
  await mkdir(join(pro, "r"), { recursive: true });
  await mkdir(join(pro, "downloads"), { recursive: true });
  await writeFile(join(pro, "r", "kpi-card.json"), KPI_ITEM);
  await writeFile(join(pro, "downloads", "framekit-templates.zip"), "PK-fake");
  await mkdir(join(pro, "bundles"), { recursive: true });
  await writeFile(join(pro, "bundles", "changelog@1.0.0.tgz"), BUNDLE);
  await writeFile(
    join(pro, "bundles", "manifest.json"),
    JSON.stringify({ "changelog@1.0.0": { sha256: BUNDLE_SHA, bytes: BUNDLE.length } }),
  );
  setProFilesDirForTests(pro);
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterAll(() => {
  setDbForTests(null);
  setPaymentProviderForTests(null);
  setGitHubAccessForTests(null);
  setEmailSenderForTests(null);
  setProFilesDirForTests(null);
  vi.restoreAllMocks();
});

beforeEach(async () => {
  mailDir = await mkdtemp(join(tmpdir(), "framekit-mail-"));
  setEmailSenderForTests(consoleSender(mailDir));
  github.calls.length = 0;
});

let n = 0;
let ip = 0;
async function webhook(event: MockEvent) {
  const { body, headers } = mockWebhook(event);
  const res = await webhookRoute(
    new NextRequest("http://localhost/api/webhooks/payments", { method: "POST", headers, body }),
  );
  expect(res.status).toBe(200);
}

/** Buys a plan; returns the emailed key and the order and license rows. */
async function buy(tier: PaidTierId) {
  const event = {
    type: "order.paid",
    orderId: `ord_d${++n}`,
    email: `d${n}@example.com`,
    tier,
  } as const;
  await webhook(event);
  const files = await readdir(mailDir);
  const emails = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile(join(mailDir, f), "utf8")) as Email),
  );
  const welcome = emails.find((e) => e.tag === "welcome" && e.to === event.email)!;
  const key = /fk_live_[0-9A-Za-z]{42}/.exec(welcome.text)![0];
  const [order] = await db.select().from(orders).where(eq(orders.providerOrderId, event.orderId));
  const [license] = await db.select().from(licenses).where(eq(licenses.orderId, order!.id));
  return { event, key, order: order!, license: license! };
}

// Each request comes from its own address unless a test says otherwise (rate limits are per IP).
const req = (path: string, key?: string, from = `10.0.0.${++ip % 250}`) =>
  new NextRequest(`http://localhost${path}`, {
    headers: { "x-forwarded-for": from, ...(key ? { authorization: `Bearer ${key}` } : {}) },
  });
const registry = (name: string, key?: string, from?: string) =>
  registryRoute(req(`/r/pro/${name}`, key, from), { params: Promise.resolve({ name }) });

describe("Pro registry", () => {
  it("serves an item for an active key and refuses it after a refund", async () => {
    const { event, key } = await buy("personal");
    const ok = await registry("kpi-card.json", key);
    expect(ok.status).toBe(200);
    expect(await ok.text()).toBe(KPI_ITEM);
    expect(ok.headers.get("cache-control")).toBe("private, no-store");

    await webhook({ ...event, type: "order.refunded" });
    const refused = await registry("kpi-card.json", key);
    expect(refused.status).toBe(403);
    const body = (await refused.json()) as { error: string; message: string };
    expect(body.error).toBe("license_revoked");
    expect(body.message).not.toContain(key);
  });

  it("answers 401 with a helpful message when the key is missing or wrong", async () => {
    const { key } = await buy("pro");
    for (const [auth, error] of [
      [undefined, "missing_license_key"],
      ["not-a-key", "invalid_license_key"],
      [`${key.slice(0, -1)}${key.endsWith("A") ? "B" : "A"}`, "invalid_license_key"],
      [`fk_live_${"x".repeat(42)}`, "invalid_license_key"],
    ] as const) {
      const res = await registry("kpi-card.json", auth);
      expect(res.status).toBe(401);
      const body = (await res.json()) as { error: string; message: string };
      expect(body.error).toBe(error);
      expect(body.message).toContain("/install-pro");
    }
  });

  it("answers 404 for unknown items and names that are not slugs", async () => {
    const { key } = await buy("pro");
    for (const name of ["nope.json", "kpi-card", "..%2Fsecret.json", "KPI-card.json", "registry"]) {
      expect((await registry(name, key)).status).toBe(404);
    }
  });

  it("rate-limits per IP and per key", async () => {
    const { key } = await buy("pro");
    let last = 200;
    for (let i = 0; i < 121 && last !== 429; i++) {
      last = (await registry("kpi-card.json", key, "203.0.113.7")).status;
    }
    expect(last).toBe(429);
    const res = await registry("kpi-card.json", key, "203.0.113.7");
    expect(res.headers.get("retry-after")).toMatch(/^\d+$/);
    expect(((await res.json()) as { message: string }).message).toMatch(/Try again/);
  });
});

describe("license lookup and downloads", () => {
  it("describes a key without revealing it", async () => {
    const { key, license } = await buy("team");
    const res = await licenseRoute(req("/api/license", key));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      status: "active",
      tier: "team",
      seats: 10,
      keyLast4: license.keyLast4,
    });
    expect(JSON.stringify(body)).not.toContain(key);
    expect((await licenseRoute(req("/api/license"))).status).toBe(401);
  });

  it("serves the templates zip to plans that include templates", async () => {
    const pro = await buy("pro");
    const res = await downloadRoute(req("/api/downloads/templates", pro.key));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/zip");
    expect(res.headers.get("content-disposition")).toContain("framekit-templates.zip");

    const personal = await buy("personal");
    const refused = await downloadRoute(req("/api/downloads/templates", personal.key));
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { error: string }).error).toBe("not_in_plan");
    expect((await downloadRoute(req("/api/downloads/templates"))).status).toBe(401);
  });
});

describe("template bundles", () => {
  const bundle = (file: string, key?: string, headers: Record<string, string> = {}) => {
    const r = req(`/api/pro/bundles/${file}`, key);
    for (const [k, v] of Object.entries(headers)) r.headers.set(k, v);
    return bundleRoute(r, { params: Promise.resolve({ file }) });
  };

  it("serves a bundle with its checksum to plans that include templates", async () => {
    const { key } = await buy("pro");
    const res = await bundle("changelog@1.0.0.tgz", key);
    expect(res.status).toBe(200);
    expect(res.headers.get("x-framekit-sha256")).toBe(BUNDLE_SHA);
    expect(res.headers.get("etag")).toBe(`"${BUNDLE_SHA}"`);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(Buffer.from(await res.arrayBuffer())).toEqual(BUNDLE);
  });

  it("answers 304 for the cached copy, after checking the key", async () => {
    const { key } = await buy("team");
    const cached = { "if-none-match": `"${BUNDLE_SHA}"` };
    const res = await bundle("changelog@1.0.0.tgz", key, cached);
    expect(res.status).toBe(304);
    expect(await res.text()).toBe("");
    expect((await bundle("changelog@1.0.0.tgz", undefined, cached)).status).toBe(401);
    const stale = await bundle("changelog@1.0.0.tgz", key, { "if-none-match": '"old"' });
    expect(stale.status).toBe(200);
  });

  it("refuses missing keys, plans without templates and refunded licenses", async () => {
    expect((await bundle("changelog@1.0.0.tgz")).status).toBe(401);
    const personal = await buy("personal");
    const refused = await bundle("changelog@1.0.0.tgz", personal.key);
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { error: string }).error).toBe("not_in_plan");

    const { event, key } = await buy("pro");
    await webhook({ ...event, type: "order.refunded" });
    const revoked = await bundle("changelog@1.0.0.tgz", key);
    expect(revoked.status).toBe(403);
    const body = (await revoked.json()) as { error: string; message: string };
    expect(body.error).toBe("license_revoked");
    expect(body.message).not.toContain(key);
  });

  it("explains unknown and outdated bundles", async () => {
    const { key } = await buy("pro");
    const old = await bundle("changelog@0.9.0.tgz", key);
    expect(old.status).toBe(404);
    expect(((await old.json()) as { message: string }).message).toMatch(
      /no longer available \(now: changelog@1\.0\.0\)\. Update @framekit\/cli/,
    );
    for (const file of ["nope@1.0.0.tgz", "../manifest.json", "changelog@1.0.0.tgz.map"]) {
      expect((await bundle(file, key)).status).toBe(404);
    }
  });
});

describe("GitHub seats", () => {
  const code = async (p: Promise<unknown>) => {
    try {
      await p;
      return "ok";
    } catch (e) {
      return e instanceof SeatError ? e.code : String(e);
    }
  };

  it("give one seat on Pro, as a collaborator", async () => {
    const { license } = await buy("pro");
    const seat = await addSeat(license.id, "Octo-Cat");
    expect(seat).toMatchObject({ username: "octo-cat", status: "pending" });
    expect(github.calls).toEqual(["grant octo-cat"]);
    // Adding the same person again is not a second seat.
    expect((await addSeat(license.id, "octo-cat")).id).toBe(seat.id);
    expect(await code(addSeat(license.id, "someone-else"))).toBe("seat_limit");
    expect(await listSeats(license.id)).toHaveLength(1);
  });

  it("give up to ten seats on Team, through the org team", async () => {
    const { license } = await buy("team");
    for (let i = 0; i < 10; i++) await addSeat(license.id, `dev${i}`);
    expect(github.calls[0]).toBe("grant dev0 team");
    expect(await code(addSeat(license.id, "dev10"))).toBe("seat_limit");
    const [first] = await listSeats(license.id);
    await removeSeat(license.id, first!.id);
    expect(github.calls.at(-1)).toBe("revoke dev0 team");
    expect(await code(addSeat(license.id, "dev10"))).toBe("ok");
  });

  it("do not let two requests take the last seat", async () => {
    const { license } = await buy("pro");
    const results = await Promise.all([
      code(addSeat(license.id, "a1")),
      code(addSeat(license.id, "b2")),
    ]);
    expect(results.sort()).toEqual(["ok", "seat_limit"]);
  });

  it("report existing access as active", async () => {
    const { license } = await buy("pro");
    expect(await addSeat(license.id, "already")).toMatchObject({ status: "active" });
  });

  it("free the seat for an unknown GitHub user", async () => {
    const { license } = await buy("pro");
    expect(await code(addSeat(license.id, "ghost"))).toBe("user_not_found");
    expect(await listSeats(license.id)).toEqual([]);
    expect(await code(addSeat(license.id, "not valid!"))).toBe("invalid_username");
  });

  it("keep a failed grant to retry, without leaking details", async () => {
    const { license } = await buy("pro");
    github.failNext = new Error("GitHub add collaborator answered 502 for ghp_secrettoken");
    expect(await code(addSeat(license.id, "octo"))).toBe("github_unavailable");
    const [failed] = await listSeats(license.id);
    expect(failed).toMatchObject({ status: "failed" });
    expect(failed!.lastError).not.toContain("ghp_");
    expect(await addSeat(license.id, "octo")).toMatchObject({ status: "pending" });
  });

  it("are not available on Personal or after revocation", async () => {
    const personal = await buy("personal");
    expect(await code(addSeat(personal.license.id, "octo"))).toBe("not_in_plan");
    const pro = await buy("pro");
    await addSeat(pro.license.id, "octo");
    await webhook({ ...pro.event, type: "order.refunded" });
    expect(github.calls.at(-1)).toBe("revoke octo");
    const [seat] = await db
      .select()
      .from(githubSeats)
      .where(eq(githubSeats.licenseId, pro.license.id));
    expect(seat).toMatchObject({ status: "removed" });
    expect(await code(addSeat(pro.license.id, "octo"))).toBe("license_inactive");
  });
});
