// GitHub: stars (gained in the month and total at its end), releases published, merged pull
// requests, and new contributors (people whose first merged PR is in the month).
//
// Stars come from GET /repos/{repo}/stargazers/history (stars per day, grouped by week, public)
// because the stargazers listing is limited to admins since July 2026. Merged PRs from the
// search API (`is:pr is:merged merged:<from>..<to>`), which allows 10 requests a minute without
// a token and 30 with one; new contributors take one search per author, so they need a token.
// Docs: https://docs.github.com/en/rest/activity/starring, .../search/search, .../releases
import { getJson, type Http } from "./http.js";
import { monthsEnding, type Month } from "./month.js";
import {
  DEFAULT_WINDOW,
  percentChange,
  type Metric,
  type Series,
  type SourceResult,
} from "./types.js";

type Options = {
  repo: string;
  token?: string;
  apiUrl?: string;
  month: Month;
  /** Months in the charts, ending with `month`. Default 6. */
  window?: number;
  http: Http;
};

type Week = { week: number; total: number; days: number[] };
type Release = { published_at: string | null; draft: boolean };
type SearchResult = {
  total_count: number;
  incomplete_results: boolean;
  items: { user: { login: string; type?: string } | null }[];
};

/** People checked for "first merged PR" (one search each). */
const MAX_AUTHORS = 20;
const DAY = 86_400_000;

export async function githubStats(o: Options): Promise<SourceResult> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(o.repo)) throw new Error(`"${o.repo}" is not owner/name.`);
  const api = (o.apiUrl ?? "https://api.github.com").replace(/\/$/, "");
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(o.token ? { Authorization: `Bearer ${o.token}` } : {}),
  };
  const get = <T>(path: string) => getJson<T>("GitHub", `${api}${path}`, { headers }, o.http);
  const months = monthsEnding(o.month, o.window ?? DEFAULT_WINDOW);
  const first = months[0]!;
  const warnings: string[] = [];
  const metrics: Metric[] = [];
  const series: Series[] = [];
  const labels = months.map((m) => m.short);
  const inMonth = (t: number, m: Month) => t >= m.start && t < m.end;

  // Stars per day, newest week first: read until the weeks are older than the chart's start.
  const { data: repo } = await get<{ stargazers_count: number }>(`/repos/${o.repo}`);
  const gained = months.map(() => 0);
  let afterMonth = 0;
  let complete = false;
  for (let page = 1; page <= 100 && !complete; page++) {
    const { data: weeks } = await get<Week[]>(
      `/repos/${o.repo}/stargazers/history?per_page=30&page=${page}`,
    );
    for (const w of weeks) {
      const sunday = w.week * 1000;
      w.days.forEach((count, i) => {
        const day = sunday + i * DAY;
        if (day >= o.month.end) afterMonth += count;
        const index = months.findIndex((m) => inMonth(day, m));
        if (index !== -1) gained[index]! += count;
      });
      if (sunday < first.start) complete = true;
    }
    if (weeks.length < 30) complete = true;
  }
  const totalAtEnd = repo.stargazers_count - afterMonth;
  const totals = months.map((_, i) => totalAtEnd - gained.slice(i + 1).reduce((a, b) => a + b, 0));
  const g = gained.at(-1)!;
  const gPrev = gained.at(-2)!;
  metrics.push(
    {
      id: "starsGained",
      label: "New GitHub stars",
      value: g,
      ...delta(g, gPrev),
      sparkline: gained,
    },
    { id: "stars", label: "GitHub stars", value: totalAtEnd, sparkline: totals },
  );
  series.push(
    { id: "starsGained", title: "New GitHub stars by month", labels, values: gained },
    { id: "stars", title: "GitHub stars", labels, values: totals },
  );

  // Releases, newest first.
  const releases = months.map(() => 0);
  for (let page = 1; page <= 10; page++) {
    const { data } = await get<Release[]>(`/repos/${o.repo}/releases?per_page=100&page=${page}`);
    let older = false;
    for (const r of data) {
      if (r.draft || !r.published_at) continue;
      const t = Date.parse(r.published_at);
      const index = months.findIndex((m) => inMonth(t, m));
      if (index !== -1) releases[index]! += 1;
      if (t < first.start) older = true;
    }
    if (older || data.length < 100) break;
  }
  metrics.push({
    id: "releases",
    label: "Releases",
    value: releases.at(-1)!,
    sparkline: releases,
  });
  series.push({ id: "releases", title: "Releases by month", labels, values: releases });

  // Merged pull requests per month (one search each).
  const search = (q: string, perPage = 1) =>
    get<SearchResult>(`/search/issues?q=${encodeURIComponent(q)}&per_page=${perPage}`);
  const range = (m: Month) => `merged:${m.firstDay}..${m.lastDay}`;
  const merged: number[] = [];
  let latest: SearchResult | undefined;
  for (const m of months) {
    const last = m.id === o.month.id;
    const { data } = await search(`repo:${o.repo} is:pr is:merged ${range(m)}`, last ? 100 : 1);
    merged.push(data.total_count);
    if (last) latest = data;
  }
  const mp = merged.at(-1)!;
  metrics.push({
    id: "mergedPrs",
    label: "Pull requests merged",
    value: mp,
    ...delta(mp, merged.at(-2)!),
    sparkline: merged,
  });
  series.push({ id: "mergedPrs", title: "Pull requests merged by month", labels, values: merged });

  // New contributors: authors of this month's merged PRs with none merged before it.
  const authors = [
    ...new Set(
      (latest?.items ?? [])
        .map((i) => i.user)
        .filter((u) => u && u.type !== "Bot" && !u.login.endsWith("[bot]"))
        .map((u) => u!.login),
    ),
  ];
  if (!o.token) {
    metrics.push({
      id: "newContributors",
      label: "New contributors",
      value: null,
      note: "needs GITHUB_TOKEN (one search per author)",
    });
  } else if (authors.length > MAX_AUTHORS || (latest?.total_count ?? 0) > 100) {
    metrics.push({
      id: "newContributors",
      label: "New contributors",
      value: null,
      note: `more than ${MAX_AUTHORS} authors or 100 merged PRs: not counted`,
    });
  } else {
    let count = 0;
    for (const login of authors) {
      const { data } = await search(
        `repo:${o.repo} is:pr is:merged author:${login} merged:<${o.month.firstDay}`,
      );
      if (data.total_count === 0) count++;
    }
    metrics.push({ id: "newContributors", label: "New contributors", value: count });
  }
  return { metrics, series, warnings };
}

function delta(current: number, previous: number): Pick<Metric, "delta"> {
  const d = percentChange(current, previous);
  return d === undefined ? {} : { delta: d };
}

/** Commits read at most for the year heatmap (100 per request). */
export const MAX_COMMIT_PAGES = 50;

export type DailyCounts = {
  /** First day, "YYYY-MM-DD" (UTC). */
  startDate: string;
  /** One count per day from startDate to the last day of `to`. */
  values: number[];
  /** True when there were more commits than MAX_COMMIT_PAGES pages: later days are low. */
  truncated: boolean;
};

type CommitItem = {
  commit: { author: { date?: string } | null; committer: { date?: string } | null };
};

/**
 * Commits per day (UTC) on the default branch, from the first day of `from` to the last of `to`.
 * GET /repos/{repo}/commits with since/until (ISO 8601), 100 per page, following the Link header's
 * rel="next". A commit counts on its author date. Merge commits count too. An empty repository
 * answers 409: no commits. Docs: https://docs.github.com/en/rest/commits/commits#list-commits
 */
export async function githubDailyCommits(o: {
  repo: string;
  token?: string;
  apiUrl?: string;
  from: Month;
  to: Month;
  http: Http;
  maxPages?: number;
}): Promise<DailyCounts> {
  if (!/^[\w.-]+\/[\w.-]+$/.test(o.repo)) throw new Error(`"${o.repo}" is not owner/name.`);
  const api = (o.apiUrl ?? "https://api.github.com").replace(/\/$/, "");
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    ...(o.token ? { Authorization: `Bearer ${o.token}` } : {}),
  };
  const days = Math.round((o.to.end - o.from.start) / DAY);
  const values = Array.from({ length: days }, () => 0);
  const since = new Date(o.from.start).toISOString().replace(/\.\d{3}Z$/, "Z");
  const until = new Date(o.to.end).toISOString().replace(/\.\d{3}Z$/, "Z");
  let url: string | undefined =
    `${api}/repos/${o.repo}/commits?since=${since}&until=${until}&per_page=100`;
  let pages = 0;
  const maxPages = o.maxPages ?? MAX_COMMIT_PAGES;
  while (url && pages < maxPages) {
    let page: { data: CommitItem[]; headers: Headers };
    try {
      page = await getJson<CommitItem[]>("GitHub", url, { headers }, o.http);
    } catch (err) {
      if ((err as { status?: number }).status === 409) break; // empty repository
      throw err;
    }
    pages++;
    for (const item of page.data) {
      const date = item.commit.author?.date ?? item.commit.committer?.date;
      const t = date ? Date.parse(date) : Number.NaN;
      if (!Number.isFinite(t) || t < o.from.start || t >= o.to.end) continue;
      values[Math.floor((t - o.from.start) / DAY)]! += 1;
    }
    url = nextLink(page.headers.get("link"));
  }
  return { startDate: o.from.firstDay, values, truncated: Boolean(url) };
}

/** The rel="next" URL of a Link header. */
export function nextLink(link: string | null): string | undefined {
  if (!link) return undefined;
  for (const part of link.split(",")) {
    const m = /<([^>]+)>\s*;\s*rel="next"/.exec(part);
    if (m) return m[1];
  }
  return undefined;
}
