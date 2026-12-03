import { mkdtemp, readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderYear, yearMonths } from "../commands/year.js";
import type { Logger } from "../log.js";
import { githubDailyCommits, nextLink } from "../stats/github.js";
import type { Http } from "../stats/http.js";
import { month } from "../stats/month.js";
import type { SourceResult } from "../stats/types.js";
import { toYearMetric, toYearProps } from "./props.js";
import { yearInReviewPropsSchema } from "./template-schema.js";

const NOW = new Date("2026-12-03T10:00:00Z");
const silent: Logger = { info() {}, warn() {}, error() {}, progress() {} } as unknown as Logger;
const brand = { name: "Acme", theme: "dark" as const };
const MONTHS = yearMonths(2025, NOW);

function fakeHttp(route: (url: URL) => Response | unknown): Http & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    sleep: async () => {},
    fetch: (async (input: string | URL) => {
      const url = new URL(String(input));
      calls.push(`${url.pathname}${url.search}`);
      const body = route(url);
      return body instanceof Response ? body : Response.json(body);
    }) as typeof fetch,
  };
}

const twelve = (f: (i: number) => number) => Array.from({ length: 12 }, (_, i) => f(i));
const github: SourceResult = {
  metrics: [
    {
      id: "starsGained",
      label: "New GitHub stars",
      value: 40,
      delta: 10,
      sparkline: twelve((i) => 10 + i * 5),
    },
    { id: "stars", label: "GitHub stars", value: 2400, sparkline: twelve((i) => 1600 + i * 70) },
    { id: "mergedPrs", label: "Pull requests merged", value: 30, sparkline: twelve(() => 30) },
    { id: "releases", label: "Releases", value: 2, sparkline: twelve((i) => i % 3) },
    { id: "newContributors", label: "New contributors", value: 3 },
  ],
  series: [
    {
      id: "stars",
      title: "GitHub stars",
      labels: MONTHS.map((m) => m.short),
      values: twelve((i) => 1600 + i * 70),
    },
  ],
  warnings: [],
};

describe("year months", () => {
  it("covers a past year, or this year so far", () => {
    expect(yearMonths(2025, NOW).map((m) => m.id)).toHaveLength(12);
    expect(
      yearMonths(2026, NOW)
        .map((m) => m.id)
        .at(-1),
    ).toBe("2026-12");
    expect(() => yearMonths(2027, NOW)).toThrow(/not started/);
    expect(() => yearMonths(1999, NOW)).toThrow(/like 2026/);
  });
});

describe("toYearMetric", () => {
  it("adds up counts, keeps levels, drops month deltas", () => {
    expect(toYearMetric(github.metrics[0]!)).toMatchObject({ value: 450 });
    expect(toYearMetric(github.metrics[0]!).delta).toBeUndefined();
    expect(toYearMetric(github.metrics[1]!).value).toBe(2400);
    // Exact totals from the source win over adding up months (unique visitors).
    expect(
      toYearMetric({ id: "visitors", label: "Website visitors", value: 9, sparkline: [5, 9] }, 11)
        .value,
    ).toBe(11);
  });
});

describe("toYearProps", () => {
  const commits = {
    startDate: "2025-01-01",
    values: Array.from({ length: 365 }, (_, i) => i % 5),
    truncated: false,
  };
  it("builds valid props with KPIs, a growth chart and the heatmap", () => {
    const r = toYearProps({ github }, { year: 2025, months: MONTHS, brand, commits });
    expect(yearInReviewPropsSchema.parse(r.props)).toEqual(r.props);
    expect(r.props.kpis.map((k) => [k.label, k.value])).toEqual([
      ["New GitHub stars", 450],
      ["Pull requests merged", 360],
      ["Releases", 12],
      ["GitHub stars", 2400],
    ]);
    expect(r.props.growth?.title).toBe("GitHub stars");
    expect(r.props.activity).toMatchObject({ unit: "commits", startDate: "2025-01-01" });
    expect(r.props.activity!.values).toHaveLength(365);
    expect(r.props.highlights).toBeUndefined();
    expect(r.props.year).toBe("2025");
  });
  it("leaves monthly-only metrics out and shows unmeasured ones as —", () => {
    const r = toYearProps(
      { github, stripe: { skipped: "STRIPE_RESTRICTED_KEY is not set" } },
      {
        year: 2025,
        months: MONTHS,
        brand,
        config: {
          metrics: ["mrr", "starsGained", "newContributors"],
          activity: "none",
          highlights: ["A", "B"],
        },
        commits,
      },
    );
    expect(r.props.kpis.map((k) => k.value)).toEqual([null, 450]);
    expect(r.warnings.join("\n")).toMatch(/newContributors is a monthly number/);
    expect(r.props.activity).toBeUndefined();
    expect(r.props.highlights?.items).toEqual(["A", "B"]);
  });
  it("titles a year that has not ended", () => {
    const r = toYearProps(
      { github },
      { year: 2026, months: yearMonths(2026, NOW), brand, partial: true },
    );
    expect(r.props.title).toBe("2026 so far");
  });
  it("needs two numbers", () => {
    expect(() =>
      toYearProps({ github: { error: "down" } }, { year: 2025, months: MONTHS, brand }),
    ).toThrow(/at least 2/);
  });
});

describe("githubDailyCommits", () => {
  it("counts commits per UTC day, following the Link header", async () => {
    const http = fakeHttp((url) => {
      const page = Number(url.searchParams.get("page") ?? 1);
      const items =
        page === 1
          ? [
              { commit: { author: { date: "2025-01-01T23:59:59Z" }, committer: null } },
              { commit: { author: { date: "2025-01-02T00:00:00Z" }, committer: null } },
              { commit: { author: null, committer: { date: "2025-12-31T12:00:00Z" } } },
            ]
          : [{ commit: { author: { date: "2024-12-31T12:00:00Z" }, committer: null } }];
      const link =
        page === 1
          ? `<https://api.github.com/repositories/1/commits?per_page=100&page=2>; rel="next", <https://api.github.com/repositories/1/commits?per_page=100&page=2>; rel="last"`
          : "";
      return new Response(JSON.stringify(items), {
        headers: { "content-type": "application/json", ...(link ? { link } : {}) },
      });
    });
    const r = await githubDailyCommits({
      repo: "acme/app",
      from: month(2025, 1),
      to: month(2025, 12),
      http,
    });
    expect(r.values).toHaveLength(365);
    expect(r.values.slice(0, 2)).toEqual([1, 1]);
    expect(r.values[364]).toBe(1);
    expect(r.values.reduce((a, b) => a + b, 0)).toBe(3);
    expect(r).toMatchObject({ startDate: "2025-01-01", truncated: false });
    expect(http.calls[0]).toBe(
      "/repos/acme/app/commits?since=2025-01-01T00:00:00Z&until=2026-01-01T00:00:00Z&per_page=100",
    );
    expect(http.calls).toHaveLength(2);
  });
  it("stops at the page limit and says so; an empty repository has no commits", async () => {
    const endless = fakeHttp(
      () =>
        new Response("[]", {
          headers: {
            "content-type": "application/json",
            link: '<https://x.test/next>; rel="next"',
          },
        }),
    );
    const r = await githubDailyCommits({
      repo: "acme/app",
      from: month(2025, 1),
      to: month(2025, 1),
      http: endless,
      maxPages: 3,
    });
    expect(r).toMatchObject({ truncated: true });
    expect(endless.calls).toHaveLength(3);
    const empty = fakeHttp(() =>
      Response.json({ message: "Git Repository is empty." }, { status: 409 }),
    );
    const e = await githubDailyCommits({
      repo: "acme/app",
      from: month(2025, 1),
      to: month(2025, 1),
      http: empty,
    });
    expect(e.values.every((v) => v === 0)).toBe(true);
  });
  it("reads rel=next from a Link header", () => {
    expect(nextLink('<a>; rel="prev", <b>; rel="next"')).toBe("b");
    expect(nextLink(null)).toBeUndefined();
  });
});

describe("renderYear", () => {
  it("reads GitHub over twelve months and writes valid props", async () => {
    const http = fakeHttp((url) => {
      const p = url.pathname;
      if (p.endsWith("/stargazers/history")) return [];
      if (p.endsWith("/releases")) return [{ published_at: "2025-03-02T10:00:00Z", draft: false }];
      if (p.startsWith("/search/issues"))
        return { total_count: 4, incomplete_results: false, items: [] };
      if (p.endsWith("/commits"))
        return [{ commit: { author: { date: "2025-06-01T10:00:00Z" }, committer: null } }];
      if (p === "/repos/acme/app") return { stargazers_count: 120 };
      return new Response("{}", { status: 404 });
    });
    const out = await mkdtemp(path.join(os.tmpdir(), "fk-year-"));
    const r = await renderYear({
      root: out,
      outDir: out,
      year: 2025,
      repo: "acme/app",
      sources: ["github"],
      propsOnly: true,
      env: {},
      fetch: http.fetch,
      sleep: http.sleep,
      now: NOW,
      log: silent,
    });
    expect(r.partial).toBe(false);
    expect(r.sources).toEqual({ github: "ok" });
    const props = yearInReviewPropsSchema.parse(JSON.parse(await readFile(r.propsFile, "utf8")));
    expect(props.kpis.find((k) => k.label === "Pull requests merged")?.value).toBe(48);
    expect(props.activity?.values.reduce((a, b) => a + b, 0)).toBe(1);
    // 12 monthly searches for merged PRs: the window is the whole year.
    expect(http.calls.filter((c) => c.startsWith("/search/issues")).length).toBeGreaterThanOrEqual(
      12,
    );
  });
});
