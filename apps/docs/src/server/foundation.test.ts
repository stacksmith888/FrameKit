import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { ENTITLEMENTS, PAID_TIERS, TIERS } from "@/lib/pricing";
import {
  generateLicenseKey,
  generateToken,
  hashToken,
  KEY_PREFIX,
  parseLicenseKey,
  randomBase62,
  sameDigest,
  verifyLicenseKey,
} from "./crypto";
import { openDb } from "./db";
import { customers, githubSeats, licenses, orders } from "./db/schema";
import { consoleSender } from "./email";
import { env, need, secret } from "./env";

describe("env", () => {
  it("applies defaults and rejects bad values", () => {
    const e = env({ NODE_ENV: "test" });
    expect(e.PAYMENT_PROVIDER).toBe("polar");
    expect(e.POLAR_SERVER).toBe("sandbox");
    expect(e.EMAIL_PROVIDER).toBe("console");
    expect(() => env({ PAYMENT_PROVIDER: "stripe" })).toThrow(/PAYMENT_PROVIDER/);
    expect(env({ GITHUB_TOKEN: "  " }).GITHUB_TOKEN).toBeUndefined();
  });

  it("names every missing variable a feature needs", () => {
    const e = env({ POLAR_ACCESS_TOKEN: "x" });
    expect(() => need("Checkout", ["POLAR_ACCESS_TOKEN", "POLAR_PRODUCT_ID_PRO"], e)).toThrow(
      "Checkout needs POLAR_PRODUCT_ID_PRO",
    );
  });

  it("requires long secrets in production and has placeholders elsewhere", () => {
    expect(secret("SESSION_SECRET", env({ NODE_ENV: "test" }))).toMatch(/dev-only/);
    expect(() => secret("SESSION_SECRET", env({ NODE_ENV: "production" }))).toThrow(/required/);
    expect(() =>
      secret("SESSION_SECRET", env({ NODE_ENV: "production", SESSION_SECRET: "short" })),
    ).toThrow(/32 characters/);
  });
});

describe("license keys", () => {
  it("have the fk_live_ prefix, a key id and a 4-character tail", () => {
    const k = generateLicenseKey("pepper");
    expect(k.key).toMatch(/^fk_live_[0-9A-Za-z]{42}$/);
    expect(k.key.startsWith(`${KEY_PREFIX}${k.keyId}`)).toBe(true);
    expect(k.keyLast4).toBe(k.key.slice(-4));
    expect(k.keyHash).toMatch(/^[0-9a-f]{64}$/);
    expect(k.keyHash).not.toContain(k.key);
  });

  it("are unique and uniformly random", () => {
    const keys = new Set(Array.from({ length: 2000 }, () => generateLicenseKey("p").key));
    expect(keys.size).toBe(2000);
    const counts = new Map<string, number>();
    for (const c of randomBase62(62_000)) counts.set(c, (counts.get(c) ?? 0) + 1);
    expect(counts.size).toBe(62);
    for (const n of counts.values()) expect(n).toBeGreaterThan(700); // expected 1000 each
  });

  it("verify against the stored hash only with the right key and pepper", () => {
    const k = generateLicenseKey("pepper");
    expect(verifyLicenseKey(k.key, k.keyHash, "pepper")).toBe(true);
    expect(verifyLicenseKey(` ${k.key}\n`, k.keyHash, "pepper")).toBe(true);
    expect(verifyLicenseKey(k.key, k.keyHash, "other")).toBe(false);
    const tampered = k.key.slice(0, -1) + (k.key.endsWith("A") ? "B" : "A");
    expect(verifyLicenseKey(tampered, k.keyHash, "pepper")).toBe(false);
  });

  it("parse only well-formed keys", () => {
    const k = generateLicenseKey("p");
    expect(parseLicenseKey(k.key)).toEqual({ keyId: k.keyId });
    expect(parseLicenseKey("fk_test_abc")).toBeNull();
    expect(parseLicenseKey(k.key + "x")).toBeNull();
    expect(parseLicenseKey("")).toBeNull();
  });

  it("compare digests safely, including bad input", () => {
    expect(sameDigest("ab", "ab")).toBe(true);
    expect(sameDigest("ab", "abcd")).toBe(false);
    expect(sameDigest("", "")).toBe(false);
  });

  it("tokens hash with the session secret", () => {
    const t = generateToken("s");
    expect(hashToken(t.token, "s")).toBe(t.hash);
    expect(hashToken(t.token, "other")).not.toBe(t.hash);
  });
});

describe("database", () => {
  it("migrates an embedded Postgres and enforces one live seat per username", async () => {
    const db = await openDb("pglite://memory");
    const [customer] = await db.insert(customers).values({ email: "a@example.com" }).returning();
    const [order] = await db
      .insert(orders)
      .values({
        provider: "mock",
        providerOrderId: "o1",
        customerId: customer!.id,
        tier: "team",
        status: "paid",
        amount: 34900,
        currency: "usd",
      })
      .returning();
    const key = generateLicenseKey("p");
    const [license] = await db
      .insert(licenses)
      .values({
        orderId: order!.id,
        customerId: customer!.id,
        tier: "team",
        seatLimit: 10,
        keyId: key.keyId,
        keyHash: key.keyHash,
        keyLast4: key.keyLast4,
      })
      .returning();
    expect(license!.status).toBe("active");

    await db.insert(githubSeats).values({ licenseId: license!.id, username: "octocat" });
    await expect(
      db.insert(githubSeats).values({ licenseId: license!.id, username: "octocat" }),
    ).rejects.toThrow();
    // Once removed, the same user can be added again.
    await db
      .update(githubSeats)
      .set({ status: "removed" })
      .where(and(eq(githubSeats.licenseId, license!.id), eq(githubSeats.username, "octocat")));
    await db.insert(githubSeats).values({ licenseId: license!.id, username: "octocat" });

    // Order ids are unique per provider.
    await expect(
      db.insert(orders).values({ ...order!, id: undefined, createdAt: undefined }),
    ).rejects.toThrow();
  });
});

describe("email", () => {
  it("saves dev emails as files", async () => {
    const dir = await mkdtemp(join(tmpdir(), "fk-email-"));
    await consoleSender(dir).send({
      to: "a@example.com",
      subject: "Hi",
      html: "<p>Hi</p>",
      text: "Hi",
      tag: "test",
    });
    const files = await readdir(dir);
    expect(files).toHaveLength(1);
    const saved = JSON.parse(await readFile(join(dir, files[0]!), "utf8")) as { to: string };
    expect(saved.to).toBe("a@example.com");
  });
});

describe("pricing config", () => {
  it("has entitlements for every paid tier, matching the listed prices and seats", () => {
    expect(TIERS.map((t) => t.price)).toEqual([0, 79, 149, 349]);
    for (const id of PAID_TIERS) expect(ENTITLEMENTS[id]).toBeDefined();
    expect(ENTITLEMENTS.team.seats).toBe(10);
    expect(TIERS.find((t) => t.id === "team")!.features.join(" ")).toContain("10 developers");
    expect(ENTITLEMENTS.personal.templates).toBe(false);
  });
});
