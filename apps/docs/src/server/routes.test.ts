import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as checkoutRoute } from "@/app/api/checkout/route";
import { openDb, setDbForTests, type Db } from "./db";
import { GitHubUserNotFound, githubAccess, githubUsernameSchema } from "./github";
import { isSameOrigin } from "./http";
import { errorMessage } from "./log";
import { setPaymentProviderForTests, type PaymentProvider } from "./payments";
import { mockProvider } from "./payments/mock";
import { clientIp, LIMITS, rateLimit } from "./rate-limit";

let db: Db;
beforeAll(async () => {
  db = await openDb("pglite://memory");
  setDbForTests(db);
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  setDbForTests(null);
  setPaymentProviderForTests(null);
  vi.restoreAllMocks();
});

describe("rate limits", () => {
  const limit = { max: 3, windowSeconds: 60 };
  it("allow up to the limit per identifier, then reset after the window", async () => {
    const t0 = new Date("2026-01-01T00:00:00Z");
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await rateLimit("t", "1.2.3.4", limit, db, t0));
    expect(results.map((r) => r.ok)).toEqual([true, true, true, false]);
    expect(results[3]!.retryAfterSeconds).toBe(60);
    expect((await rateLimit("t", "5.6.7.8", limit, db, t0)).ok).toBe(true);
    expect((await rateLimit("other", "1.2.3.4", limit, db, t0)).ok).toBe(true);
    const later = new Date(t0.getTime() + 61_000);
    expect(await rateLimit("t", "1.2.3.4", limit, db, later)).toMatchObject({
      ok: true,
      remaining: 2,
    });
  });

  it("store identifiers only as hashes", async () => {
    await rateLimit("hash", "fk_live_secretsecret", limit, db);
    const rows = await db.select().from((await import("./db/schema")).rateLimits);
    expect(JSON.stringify(rows)).not.toContain("secretsecret");
  });

  it("read the client IP from the proxy headers", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "9.9.9.9, 10.0.0.1" }))).toBe("9.9.9.9");
    expect(clientIp(new Headers({ "x-real-ip": "8.8.8.8" }))).toBe("8.8.8.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});

describe("same-origin check", () => {
  const req = (headers: Record<string, string>) =>
    new NextRequest("https://framekit.dev/api/checkout", { method: "POST", headers });
  it("accepts our own pages and rejects other sites", () => {
    expect(isSameOrigin(req({ origin: "https://framekit.dev" }))).toBe(true);
    expect(isSameOrigin(req({ "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(isSameOrigin(req({ origin: "https://evil.example" }))).toBe(false);
    expect(
      isSameOrigin(req({ origin: "https://framekit.dev", "sec-fetch-site": "cross-site" })),
    ).toBe(false);
    expect(isSameOrigin(req({}))).toBe(false);
  });
});

describe("checkout route", () => {
  const form = (tier: string, headers: Record<string, string> = { origin: "http://localhost" }) =>
    checkoutRoute(
      new NextRequest("http://localhost/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", ...headers },
        body: new URLSearchParams({ tier }).toString(),
      }),
    );

  it("redirects to the provider's checkout with the success and return URLs", async () => {
    const seen: Parameters<PaymentProvider["createCheckout"]>[0][] = [];
    const mock = mockProvider();
    setPaymentProviderForTests({
      ...mock,
      createCheckout: async (request) => {
        seen.push(request);
        return mock.createCheckout(request);
      },
    });
    const res = await form("pro", { origin: "http://localhost", "x-forwarded-for": "1.1.1.1" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toMatch(
      /^http:\/\/localhost\/dev\/mock-checkout\?checkout=mock_checkout_.+&tier=pro$/,
    );
    expect(seen[0]).toEqual({
      tier: "pro",
      successUrl: "http://localhost/thank-you?session={CHECKOUT_ID}",
      returnUrl: "http://localhost/pricing",
    });
  });

  it("sends invalid tiers, provider errors and floods back to pricing", async () => {
    setPaymentProviderForTests(mockProvider());
    expect((await form("free")).headers.get("location")).toContain("/pricing?checkout=invalid");
    setPaymentProviderForTests({
      ...mockProvider(),
      createCheckout: async () => {
        throw new Error("Polar /checkouts/ answered 500");
      },
    });
    expect((await form("pro")).headers.get("location")).toContain("/pricing?checkout=error");
    setPaymentProviderForTests(mockProvider());
    const ip = { origin: "http://localhost", "x-forwarded-for": "2.2.2.2" };
    for (let i = 0; i < LIMITS.checkout.max; i++) await form("pro", ip);
    expect((await form("pro", ip)).headers.get("location")).toContain("checkout=busy");
  });

  it("refuses cross-site posts", async () => {
    expect((await form("pro", { origin: "https://evil.example" })).status).toBe(403);
  });
});

describe("GitHub access", () => {
  type Call = { method: string; path: string; body?: unknown };
  function fake(responses: Record<string, Response | (() => Response)>) {
    const calls: Call[] = [];
    const fetchStub = async (url: string | URL | Request, init?: RequestInit) => {
      const path = String(url).replace("https://api.github.com", "");
      const method = init?.method ?? "GET";
      calls.push({ method, path, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      const r = responses[`${method} ${path}`];
      if (!r) return new Response(null, { status: 404 });
      return typeof r === "function" ? r() : r.clone();
    };
    return { calls, fetch: fetchStub as typeof fetch };
  }
  const ok = () => Response.json({ login: "octo" });

  it("invites a collaborator with read access, or reports existing access", async () => {
    const f = fake({
      "GET /users/octo": ok(),
      "PUT /repos/acme/framekit-pro/collaborators/octo": new Response(null, { status: 201 }),
    });
    const gh = githubAccess({ token: "t", repo: "acme/framekit-pro", fetch: f.fetch });
    expect(await gh.grant("octo", false)).toBe("invited");
    expect(f.calls[1]).toEqual({
      method: "PUT",
      path: "/repos/acme/framekit-pro/collaborators/octo",
      body: { permission: "pull" },
    });
    const g = fake({
      "GET /users/octo": ok(),
      "PUT /repos/acme/framekit-pro/collaborators/octo": new Response(null, { status: 204 }),
    });
    const already = githubAccess({ token: "t", repo: "acme/framekit-pro", fetch: g.fetch });
    expect(await already.grant("octo", false)).toBe("active");
  });

  it("reports unknown users", async () => {
    const gh = githubAccess({ token: "t", repo: "acme/framekit-pro", fetch: fake({}).fetch });
    await expect(gh.grant("ghost", false)).rejects.toBeInstanceOf(GitHubUserNotFound);
  });

  it("uses the org team for team licenses", async () => {
    const f = fake({
      "GET /users/octo": ok(),
      "PUT /orgs/acme/teams/pro/memberships/octo": Response.json({ state: "pending" }),
      "DELETE /orgs/acme/teams/pro/memberships/octo": new Response(null, { status: 204 }),
    });
    const gh = githubAccess({
      token: "t",
      repo: "acme/r",
      org: "acme",
      team: "pro",
      fetch: f.fetch,
    });
    expect(await gh.grant("octo", true)).toBe("invited");
    await gh.revoke("octo", true);
    expect(f.calls.at(-1)).toMatchObject({
      method: "DELETE",
      path: "/orgs/acme/teams/pro/memberships/octo",
    });
  });

  it("removes the collaborator and their pending invitation", async () => {
    const f = fake({
      "DELETE /repos/acme/r/collaborators/octo": new Response(null, { status: 204 }),
      "GET /repos/acme/r/invitations?per_page=100&page=1": Response.json([
        { id: 7, invitee: { login: "Octo" } },
        { id: 8, invitee: { login: "someone" } },
      ]),
      "DELETE /repos/acme/r/invitations/7": new Response(null, { status: 204 }),
    });
    await githubAccess({ token: "t", repo: "acme/r", fetch: f.fetch }).revoke("octo", false);
    expect(f.calls.map((c) => `${c.method} ${c.path}`)).toEqual([
      "DELETE /repos/acme/r/collaborators/octo",
      "GET /repos/acme/r/invitations?per_page=100&page=1",
      "DELETE /repos/acme/r/invitations/7",
    ]);
  });

  it("validates usernames", () => {
    expect(githubUsernameSchema.parse(" Octo-Cat ")).toBe("octo-cat");
    for (const bad of ["-octo", "octo-", "oc--to", "a".repeat(40), "oc to", ""]) {
      expect(githubUsernameSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe("error messages", () => {
  it("never carry keys, secrets, tokens or email addresses", () => {
    const message = errorMessage(
      new Error(
        "failed for fk_live_abcDEF123 buyer@example.com whsec_abc+/= polar_oat_XYZ ghp_abc github_pat_1_x re_123456789012",
      ),
    );
    for (const leak of [
      "fk_live_",
      "buyer@",
      "whsec_",
      "polar_oat",
      "ghp_",
      "github_pat",
      "re_1234",
    ]) {
      expect(message).not.toContain(leak);
    }
    expect(errorMessage("x".repeat(1000))).toHaveLength(500);
  });
});

describe("test mode in production builds", () => {
  it("is only possible on localhost", async () => {
    const { env, testModeAllowed } = await import("./env");
    const { mockRequestAllowed } = await import("./payments");
    const prod = (site: string) =>
      env({
        NODE_ENV: "production",
        ALLOW_MOCK_PAYMENTS: "1",
        PAYMENT_PROVIDER: "mock",
        NEXT_PUBLIC_SITE_URL: site,
      });
    expect(testModeAllowed(prod("http://localhost:3917"))).toBe(true);
    expect(testModeAllowed(prod("https://framekit.dev"))).toBe(false);
    expect(testModeAllowed(env({ NODE_ENV: "development" }))).toBe(false);
    expect(
      mockRequestAllowed(new URL("http://localhost:3917/x"), prod("http://localhost:3917")),
    ).toBe(true);
    // Site URL missing at run time (defaults to localhost), but the request is for the real site.
    expect(
      mockRequestAllowed(new URL("https://framekit.dev/x"), prod("http://localhost:3000")),
    ).toBe(false);
  });
});
