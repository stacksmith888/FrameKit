import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderStats } from "../commands/stats.js";
import type { Logger } from "../log.js";
import { githubStats } from "./github.js";
import { getJson, redact, type Http } from "./http.js";
import { month, monthsEnding, parseMonth, previousMonth } from "./month.js";
import { plausibleStats } from "./plausible.js";
import { toStatsProps } from "./props.js";
import { countsAt, monthlyAmount, stripeStatsFrom, type StripeSubscription } from "./stripe.js";
import { statsRecapPropsSchema } from "./template-schema.js";
import type { SourceResult } from "./types.js";

const NOV = month(2026, 11);
const NOW = new Date("2026-12-03T10:00:00Z");
const t = (iso: string) => Date.parse(iso) / 1000;
const noSleep = async () => {};
const silent: Logger = { info() {}, warn() {}, error() {}, progress() {} } as unknown as Logger;

type Route = (url: URL, init: RequestInit) => unknown;
function fakeHttp(routes: Record<string, Route>): Http & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    sleep: noSleep,
    fetch: (async (input: string | URL, init: RequestInit = {}) => {
      const url = new URL(String(input));
      calls.push(`${init.method ?? "GET"} ${url.pathname}${url.search}`);
      const key = Object.keys(routes).find((k) => url.pathname.endsWith(k));
      if (!key) return new Response("{}", { status: 404 });
      const body = routes[key]!(url, init);
      if (body instanceof Response) return body;
      return Response.json(body);
    }) as typeof fetch,
  };
}

describe("months", () => {
  it("parses YYYY-MM and gives UTC bounds", () => {
    const m = parseMonth("2026-02", NOW);
    expect(m).toMatchObject({
      id: "2026-02",
      firstDay: "2026-02-01",
      lastDay: "2026-02-28",
      long: "February 2026",
    });
    expect(new Date(m.end).toISOString()).toBe("2026-03-01T00:00:00.000Z");
    expect(() => parseMonth("2026-13", NOW)).toThrow(/2026-11/);
    expect(() => parseMonth("2027-01", NOW)).toThrow(/not started/);
    expect(previousMonth(NOW).id).toBe("2026-11");
    expect(monthsEnding(month(2026, 2), 3).map((x) => x.id)).toEqual([
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });
});

describe("http", () => {
  it("redacts key-like text from service errors", async () => {
    expect(redact("Invalid API Key provided: rk_live_****abcd")).toBe(
      "Invalid API Key provided: [redacted]",
    );
    const http = fakeHttp({
      "/x": () =>
        Response.json(
          { error: { message: "Invalid API Key provided: rk_live_****abcd" } },
          { status: 401 },
        ),
    });
    await expect(getJson("Stripe", "https://api.example/x", {}, http)).rejects.toThrow(
      "Stripe answered 401: Invalid API Key provided: [redacted] (check the API key)",
    );
  });

  it("waits for Retry-After on 429 and retries", async () => {
    let n = 0;
    const waits: number[] = [];
    const http: Http = {
      sleep: async (ms) => void waits.push(ms),
      fetch: (async () =>
        ++n === 1
          ? new Response("", { status: 429, headers: { "retry-after": "3" } })
          : Response.json({ ok: 1 })) as typeof fetch,
    };
    await expect(getJson("X", "https://x/y", {}, http)).resolves.toMatchObject({ data: { ok: 1 } });
    expect(waits).toEqual([3000]);
  });
});

describe("github", () => {
  // Weeks start on Sunday: 2026-11-29, 2026-11-22, then 2026-10-25 (with Oct 25-31).
  const weeks = [
    { week: t("2026-11-29T00:00:00Z"), total: 9, days: [1, 2, 3, 3, 0, 0, 0] }, // Nov 29, 30, then Dec 1, 2
    { week: t("2026-11-22T00:00:00Z"), total: 7, days: [1, 1, 1, 1, 1, 1, 1] },
    { week: t("2026-05-03T00:00:00Z"), total: 4, days: [4, 0, 0, 0, 0, 0, 0] },
  ];
  const routes = (merged: Record<string, number>) => ({
    "/repos/acme/app": () => ({ stargazers_count: 1000 }),
    "/stargazers/history": () => weeks,
    "/releases": () => [
      { published_at: "2026-11-10T00:00:00Z", draft: false },
      { published_at: "2026-11-20T00:00:00Z", draft: true },
      { published_at: "2026-10-01T00:00:00Z", draft: false },
      { published_at: "2026-04-01T00:00:00Z", draft: false },
    ],
    "/search/issues": (url: URL) => {
      const q = url.searchParams.get("q")!;
      if (q.includes("author:"))
        return { total_count: q.includes("author:old") ? 4 : 0, items: [] };
      const month = /merged:(\d{4}-\d{2})/.exec(q)![1]!;
      return {
        total_count: merged[month] ?? 0,
        incomplete_results: false,
        items:
          month === "2026-11"
            ? [
                { user: { login: "old" } },
                { user: { login: "newbie" } },
                { user: { login: "dependabot[bot]", type: "Bot" } },
              ]
            : [],
      };
    },
  });

  it("counts stars, releases, merged PRs and new contributors for the month", async () => {
    const http = fakeHttp(routes({ "2026-11": 12, "2026-10": 8 }));
    const r = await githubStats({ repo: "acme/app", token: "ghs_x", month: NOV, http });
    const byId = Object.fromEntries(r.metrics.map((m) => [m.id, m]));
    // Nov: 7 (22-28) + 1 + 2 (29, 30) = 10; Dec 1-2 (3 + 3) came after the month.
    expect(byId.starsGained).toMatchObject({ value: 10, sparkline: [0, 0, 0, 0, 0, 10] });
    expect(byId.stars!.value).toBe(994);
    expect(byId.releases!.value).toBe(1);
    expect(byId.mergedPrs).toMatchObject({ value: 12, delta: 50 });
    expect(byId.newContributors!.value).toBe(1);
    expect(http.calls.some((c) => c.includes("author%3Adependabot"))).toBe(false);
  });

  it("leaves new contributors unavailable without a token", async () => {
    const r = await githubStats({ repo: "acme/app", month: NOV, http: fakeHttp(routes({})) });
    expect(r.metrics.find((m) => m.id === "newContributors")).toMatchObject({ value: null });
  });
});

describe("stripe", () => {
  const price = (amount: number | null, interval: "month" | "year" = "month", extra = {}) => ({
    currency: "usd",
    unit_amount: amount,
    recurring: { interval, interval_count: 1, ...extra },
  });
  const sub = (o: Partial<StripeSubscription> & { id: string }): StripeSubscription => ({
    customer: `cus_${o.id}`,
    status: "active",
    start_date: t("2026-01-15T00:00:00Z"),
    ended_at: null,
    trial_start: null,
    trial_end: null,
    currency: "usd",
    items: { data: [{ quantity: 1, price: price(2900) }] },
    ...o,
  });

  it("normalizes intervals to a month and skips metered prices", () => {
    expect(
      monthlyAmount(
        sub({ id: "a", items: { data: [{ quantity: 2, price: price(12000, "year") }] } }),
      ),
    ).toEqual({
      amount: 20,
      skipped: 0,
    });
    expect(
      monthlyAmount(
        sub({
          id: "b",
          items: { data: [{ price: price(5, "month", { usage_type: "metered" }) }] },
        }),
      ),
    ).toEqual({ amount: 0, skipped: 1 });
  });

  it("rebuilds MRR and customers at each month end", () => {
    const subs = [
      sub({ id: "keep" }), // $29 all year
      sub({ id: "new", start_date: t("2026-11-10T00:00:00Z") }), // +$29 in Nov
      sub({ id: "gone", status: "canceled", ended_at: t("2026-11-05T00:00:00Z") }), // churned in Nov
      sub({
        id: "trial",
        start_date: t("2026-11-20T00:00:00Z"),
        trial_start: t("2026-11-20T00:00:00Z"),
        trial_end: t("2026-12-04T00:00:00Z"),
      }), // in trial at Nov end: not MRR
      sub({ id: "never", status: "incomplete_expired", start_date: t("2026-11-02T00:00:00Z") }),
      sub({
        id: "eur",
        currency: "eur",
        items: { data: [{ price: { ...price(1000), currency: "eur" } }] },
      }),
    ];
    expect(countsAt(subs[3]!, NOV.end - 1)).toBe(false);
    const r = stripeStatsFrom(subs, { month: NOV });
    const byId = Object.fromEntries(r.metrics.map((m) => [m.id, m]));
    expect(byId.mrr).toMatchObject({
      value: 58,
      prefix: "$",
      delta: 0,
      sparkline: [58, 58, 58, 58, 58, 58],
    });
    expect(byId.newCustomers!.value).toBe(2); // "new" and "trial" (first subscription started)
    expect(byId.churnedCustomers).toMatchObject({ value: 1, invertDelta: true });
    expect(byId.activeCustomers!.value).toBe(2);
    expect(r.warnings.join(" ")).toMatch(/USD subscriptions only; EUR left out/);
  });
});

describe("plausible", () => {
  it("queries v2 for the month, the months before it, and the top page", async () => {
    const bodies: Record<string, unknown>[] = [];
    const http = fakeHttp({
      "/api/v2/query": (_url, init) => {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>;
        bodies.push(body);
        expect((init.headers as Record<string, string>).Authorization).toBe("Bearer pk");
        const dims = body.dimensions as string[] | undefined;
        if (dims?.[0] === "time:month") {
          return {
            results: [
              { dimensions: ["2026-10-01"], metrics: [800, 2000] },
              { dimensions: ["2026-11-01"], metrics: [1000, 2600] },
            ],
          };
        }
        if (dims?.[0] === "event:page")
          return { results: [{ dimensions: ["/pricing"], metrics: [420] }] };
        return { results: [{ dimensions: [], metrics: [1000, 2600] }] };
      },
    });
    const r = await plausibleStats({
      key: "pk",
      siteId: "acme.dev",
      month: NOV,
      http,
      baseUrl: "https://stats.acme.dev/",
    });
    expect(http.calls[0]).toBe("POST /api/v2/query");
    expect(bodies[0]).toMatchObject({
      site_id: "acme.dev",
      date_range: ["2026-06-01", "2026-11-30"],
    });
    const byId = Object.fromEntries(r.metrics.map((m) => [m.id, m]));
    expect(byId.visitors).toMatchObject({
      value: 1000,
      delta: 25,
      sparkline: [0, 0, 0, 0, 800, 1000],
    });
    expect(byId.topPage).toMatchObject({ label: "Top page: /pricing", value: 420 });
  });
});

describe("toStatsProps", () => {
  const brand = { name: "Acme", theme: "dark" as const };
  const github: SourceResult = {
    metrics: [
      { id: "starsGained", label: "New GitHub stars", value: 10 },
      { id: "mergedPrs", label: "Pull requests merged", value: 12, delta: 50 },
      { id: "newContributors", label: "New contributors", value: null, note: "needs GITHUB_TOKEN" },
    ],
    series: [
      { id: "starsGained", title: "Stars", labels: ["Oct", "Nov"], values: [3, 10] },
      { id: "stars", title: "Total", labels: ["Oct", "Nov"], values: [984, 994] },
    ],
    warnings: [],
  };

  it("picks available metrics by priority and two different charts", () => {
    const r = toStatsProps({ github, stripe: { skipped: "no key" } }, { month: NOV, brand });
    expect(r.kpis.map((k) => k.id)).toEqual(["starsGained", "mergedPrs"]);
    expect(r.trend).toBe("stars");
    expect(r.bars).toBe("starsGained");
    expect(statsRecapPropsSchema.parse(r.props)).toEqual(r.props);
    expect(r.props.period).toBe("November 2026");
  });

  it('shows listed but unmeasurable metrics as "—" and leaves failed ones out', () => {
    const r = toStatsProps(
      {
        github,
        stripe: { error: "Stripe answered 401" },
        plausible: { skipped: "PLAUSIBLE_API_KEY is not set" },
      },
      {
        month: NOV,
        brand,
        stats: { metrics: ["mrr", "visitors", "newContributors", "mergedPrs"] },
      },
    );
    expect(r.props.kpis.map((k) => [k.label, k.value])).toEqual([
      ["Website visitors", null],
      ["New contributors", null],
      ["Pull requests merged", 12],
    ]);
    expect(r.warnings.join("\n")).toMatch(/Monthly recurring revenue is left out: stripe failed/);
    expect(r.warnings.join("\n")).toMatch(
      /Website visitors is shown as "—": PLAUSIBLE_API_KEY is not set/,
    );
  });

  it("refuses to make a video from fewer than 2 numbers", () => {
    expect(() =>
      toStatsProps(
        { github: { ...github, metrics: github.metrics.slice(0, 1) } },
        { month: NOV, brand },
      ),
    ).toThrow(/at least 2/);
  });
});

describe("render stats --props-only", () => {
  it("reads the sources set up and writes props.json", async () => {
    const out = await mkdtemp(path.join(os.tmpdir(), "fk-stats-"));
    const http = fakeHttp({
      "/repos/acme/app": () => ({ stargazers_count: 50 }),
      "/stargazers/history": () => [],
      "/releases": () => [],
      "/search/issues": () => ({ total_count: 3, items: [] }),
    });
    const result = await renderStats({
      root: out,
      month: "2026-11",
      repo: "acme/app",
      outDir: out,
      propsOnly: true,
      env: {},
      fetch: http.fetch,
      sleep: noSleep,
      now: NOW,
      log: silent,
    });
    expect(result.sources).toEqual({ github: "ok", stripe: "skipped", plausible: "skipped" });
    const props = JSON.parse(await readFile(result.propsFile, "utf8"));
    expect(statsRecapPropsSchema.parse(props).kpis.length).toBeGreaterThanOrEqual(2);
    // Nothing but GitHub was called; no key or number went anywhere else.
    expect(
      http.calls.every((c) => c.startsWith("GET /repos/") || c.startsWith("GET /search/")),
    ).toBe(true);
  });

  it("says what to set up when no source is", async () => {
    await expect(
      renderStats({
        root: os.tmpdir(),
        outDir: os.tmpdir(),
        propsOnly: true,
        env: {},
        now: NOW,
        log: silent,
      }),
    ).rejects.toThrow(/No stats source is set up: github: no repository/);
  });
});
