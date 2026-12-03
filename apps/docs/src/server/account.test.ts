// Sign-in links, sessions and account actions on an in-memory database.
import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { getInfo as getItem } from "@/playground/catalog";
import { isCodeLocked, isUnlocked, NO_ACCESS } from "@/playground/gating";
import type { PaidTierId } from "@/lib/pricing";
import { accessFor, addGitHubSeat, getAccount, regenerateKey, removeGitHubSeat } from "./account";
import {
  consumeSignIn,
  csrfToken,
  customerForSession,
  endSession,
  LINK_MINUTES,
  requestSignIn,
  SESSION_DAYS,
} from "./auth";
import { generateLicenseKey } from "./crypto";
import { openDb, setDbForTests, type Db } from "./db";
import { customers, licenses, loginTokens, orders } from "./db/schema";
import { consoleSender, setEmailSenderForTests, type Email } from "./email";
import { setGitHubAccessForTests } from "./github";
import { findLicenseByKey } from "./store/licenses";

let db: Db;
let mailDir: string;
const SITE = "https://framekit.test";

beforeAll(async () => {
  db = await openDb("pglite://memory");
  setDbForTests(db);
  setGitHubAccessForTests({
    configured: true,
    grant: async () => "invited",
    revoke: async () => {},
  });
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterAll(() => {
  setDbForTests(null);
  setEmailSenderForTests(null);
  setGitHubAccessForTests(null);
  vi.restoreAllMocks();
});
beforeEach(async () => {
  mailDir = await mkdtemp(join(tmpdir(), "framekit-mail-"));
  setEmailSenderForTests(consoleSender(mailDir));
});

async function emails(): Promise<Email[]> {
  const files = (await readdir(mailDir)).sort();
  return Promise.all(
    files.map(async (f) => JSON.parse(await readFile(join(mailDir, f), "utf8")) as Email),
  );
}

let n = 0;
/** A customer with one license of `tier` (and its key). */
async function customerWith(tier: PaidTierId, status: "active" | "revoked" = "active") {
  const email = `acct${++n}@example.com`;
  const [customer] = await db.insert(customers).values({ email }).returning();
  const [order] = await db
    .insert(orders)
    .values({
      provider: "mock",
      providerOrderId: `acct_ord_${n}`,
      customerId: customer!.id,
      tier,
      status: "paid",
      amount: 100,
      currency: "usd",
    })
    .returning();
  const key = generateLicenseKey();
  const [license] = await db
    .insert(licenses)
    .values({
      orderId: order!.id,
      customerId: customer!.id,
      tier,
      seatLimit: tier === "team" ? 10 : 1,
      keyId: key.keyId,
      keyHash: key.keyHash,
      keyLast4: key.keyLast4,
      status,
    })
    .returning();
  return { email, customer: customer!, license: license!, key: key.key };
}

const linkToken = (mail: Email) =>
  new URL(/https?:\/\/\S+/.exec(mail.text)![0]).searchParams.get("token")!;

describe("magic-link sign-in", () => {
  it("emails a link that signs in exactly once", async () => {
    const { email, customer } = await customerWith("pro");
    await requestSignIn(email, SITE, db);
    const [mail] = await emails();
    expect(mail).toMatchObject({ to: email, tag: "sign-in" });
    expect(mail!.text).toContain(`${SITE}/account/verify?token=`);
    const token = linkToken(mail!);

    const session = await consumeSignIn(token, db);
    expect(session?.customerId).toBe(customer.id);
    expect(await consumeSignIn(token, db)).toBeNull();

    const signedIn = await customerForSession(session!.token, db);
    expect(signedIn?.customer.email).toBe(email);
    // Only hashes are stored.
    const rows = await db.select().from(loginTokens).where(eq(loginTokens.email, email));
    expect(JSON.stringify(rows)).not.toContain(token);
  });

  it("expires links after 15 minutes and sessions after 30 days", async () => {
    const { email } = await customerWith("pro");
    const t0 = new Date();
    await requestSignIn(email, SITE, db, t0);
    const token = linkToken((await emails())[0]!);
    const late = new Date(t0.getTime() + LINK_MINUTES * 60_000 + 1000);
    expect(await consumeSignIn(token, db, late)).toBeNull();

    await requestSignIn(email, SITE, db, t0);
    const fresh = linkToken((await emails())[1]!);
    const session = await consumeSignIn(fresh, db, t0);
    const after = new Date(t0.getTime() + SESSION_DAYS * 86_400_000 + 1000);
    expect(await customerForSession(session!.token, db, after)).toBeNull();
  });

  it("tells unknown addresses there is no purchase, without a link", async () => {
    await requestSignIn("nobody@example.com", SITE, db);
    const [mail] = await emails();
    expect(mail).toMatchObject({ to: "nobody@example.com", tag: "no-account" });
    expect(mail!.text).not.toContain("token=");
  });

  it("rejects garbage tokens and ends sessions on sign-out", async () => {
    expect(await consumeSignIn("x", db)).toBeNull();
    expect(await consumeSignIn("a".repeat(43), db)).toBeNull();
    expect(await customerForSession("nope", db)).toBeNull();
    const { email } = await customerWith("pro");
    await requestSignIn(email, SITE, db);
    const session = await consumeSignIn(linkToken((await emails())[0]!), db);
    await endSession(session!.token, db);
    expect(await customerForSession(session!.token, db)).toBeNull();
  });

  it("derives a CSRF token per session", () => {
    expect(csrfToken("a")).toMatch(/^[0-9a-f]{64}$/);
    expect(csrfToken("a")).toBe(csrfToken("a"));
    expect(csrfToken("a")).not.toBe(csrfToken("b"));
  });
});

describe("account", () => {
  it("regenerates a key: the old one stops working, the new one works", async () => {
    const { customer, license, key } = await customerWith("pro");
    const fresh = await regenerateKey(customer.id, license.id, SITE, db);
    expect(fresh.key).not.toBe(key);
    expect(await findLicenseByKey(key, db)).toBeNull();
    expect((await findLicenseByKey(fresh.key, db))?.id).toBe(license.id);
    const [updated] = await db.select().from(licenses).where(eq(licenses.id, license.id));
    expect(updated).toMatchObject({ keyLast4: fresh.keyLast4 });
    expect(updated!.keyRotatedAt).toBeInstanceOf(Date);
    const [notice] = await emails();
    expect(notice).toMatchObject({ tag: "key-regenerated", to: customer.email });
    expect(notice!.text).toContain(fresh.keyLast4);
    expect(notice!.text).not.toContain(fresh.key);
  });

  it("only acts on the customer's own, active licenses", async () => {
    const mine = await customerWith("pro");
    const theirs = await customerWith("pro");
    await expect(regenerateKey(mine.customer.id, theirs.license.id, SITE, db)).rejects.toThrow(
      "not on your account",
    );
    await expect(addGitHubSeat(mine.customer.id, theirs.license.id, "octo", db)).rejects.toThrow(
      "not on your account",
    );
    const revoked = await customerWith("pro", "revoked");
    await expect(regenerateKey(revoked.customer.id, revoked.license.id, SITE, db)).rejects.toThrow(
      "not active",
    );
  });

  it("lists licenses with seats, and orders", async () => {
    const { customer, license } = await customerWith("team");
    const seat = await addGitHubSeat(customer.id, license.id, "octo", db);
    let account = await getAccount(customer.id, db);
    expect(account.licenses).toHaveLength(1);
    expect(account.licenses[0]!.seats.map((s) => s.username)).toEqual(["octo"]);
    expect(account.licenses[0]!.entitlements.templates).toBe(true);
    expect(account.orders).toHaveLength(1);
    await removeGitHubSeat(customer.id, license.id, seat.id, db);
    account = await getAccount(customer.id, db);
    expect(account.licenses[0]!.seats).toEqual([]);
  });

  it("combines what active licenses unlock", async () => {
    const personal = await customerWith("personal");
    expect(await accessFor(personal.customer.id, db)).toEqual({
      proComponents: true,
      templates: false,
    });
    const pro = await customerWith("pro");
    expect(await accessFor(pro.customer.id, db)).toEqual({ proComponents: true, templates: true });
    const revoked = await customerWith("team", "revoked");
    expect(await accessFor(revoked.customer.id, db)).toEqual({
      proComponents: false,
      templates: false,
    });
  });
});

describe("playground gating", () => {
  const free = getItem("counter")!;
  // As they are with paid plans on (without them, every item is free).
  const proComponent = { ...getItem("kpi-card")!, tier: "pro" } as typeof free;
  const template = { ...getItem("product-launch")!, tier: "pro" } as typeof free;

  it("unlocks every item without paid plans", () => {
    for (const id of ["counter", "kpi-card", "product-launch"]) {
      expect(isCodeLocked(getItem(id)!), id).toBe(false);
    }
  });

  it("locks Pro items for visitors without a license", () => {
    expect(isCodeLocked(free)).toBe(false);
    expect(isCodeLocked(proComponent)).toBe(true);
    expect(isCodeLocked(template)).toBe(true);
  });

  it("unlocks what the license includes", () => {
    const personal = { proComponents: true, templates: false };
    expect(isUnlocked(proComponent, personal)).toBe(true);
    expect(isUnlocked(template, personal)).toBe(false);
    const pro = { proComponents: true, templates: true };
    expect(isUnlocked(template, pro)).toBe(true);
    expect(isUnlocked(free, NO_ACCESS)).toBe(true);
  });
});

describe("signed-in routes", () => {
  async function signIn(tier: PaidTierId) {
    const { email } = await customerWith(tier);
    await requestSignIn(email, SITE, db);
    const mail = (await emails()).find((m) => m.to === email)!;
    return (await consumeSignIn(linkToken(mail), db))!.token;
  }
  const get = async (path: string, token?: string) => {
    const { NextRequest } = await import("next/server");
    return new NextRequest(`http://localhost${path}`, {
      headers: {
        "x-forwarded-for": `10.9.0.${++n % 250}`,
        ...(token ? { cookie: `fk_session=${token}` } : {}),
      },
    });
  };

  it("report access for the session's licenses", async () => {
    const { GET } = await import("@/app/api/account/access/route");
    const personal = await signIn("personal");
    expect(await (await GET(await get("/api/account/access", personal))).json()).toEqual({
      signedIn: true,
      proComponents: true,
      templates: false,
    });
    expect(await (await GET(await get("/api/account/access"))).json()).toMatchObject({
      signedIn: false,
      proComponents: false,
    });
  });

  it("download templates with the session cookie", async () => {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const { setProFilesDirForTests } = await import("./pro-files");
    const dir = await mkdtemp(join(tmpdir(), "framekit-pro-"));
    await mkdir(join(dir, "downloads"));
    await writeFile(join(dir, "downloads", "framekit-templates.zip"), "PK");
    setProFilesDirForTests(dir);
    try {
      const { GET } = await import("@/app/api/downloads/templates/route");
      expect((await GET(await get("/api/downloads/templates", await signIn("pro")))).status).toBe(
        200,
      );
      const personal = await GET(await get("/api/downloads/templates", await signIn("personal")));
      expect(personal.status).toBe(403);
      expect((await GET(await get("/api/downloads/templates"))).status).toBe(401);
    } finally {
      setProFilesDirForTests(null);
    }
  });
});
