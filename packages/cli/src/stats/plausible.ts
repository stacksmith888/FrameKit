// Plausible: visitors and pageviews for the month (with the change from the month before), the
// top page, and visitors per month for charts. Stats API v2: POST <base>/api/v2/query with a
// Stats API key (PLAUSIBLE_API_KEY). Works with self-hosted Plausible (PLAUSIBLE_BASE_URL).
// Docs: https://plausible.io/docs/stats-api
import { getJson, type Http } from "./http.js";
import { monthsEnding, type Month } from "./month.js";
import { percentChange, type Metric, type SourceResult } from "./types.js";

type QueryResult = { results: { metrics: number[]; dimensions: string[] }[] };

export async function plausibleStats(o: {
  key: string;
  siteId: string;
  baseUrl?: string;
  month: Month;
  http: Http;
}): Promise<SourceResult> {
  const base = (o.baseUrl || "https://plausible.io").replace(/\/$/, "");
  const query = async (body: Record<string, unknown>) =>
    (
      await getJson<QueryResult>(
        "Plausible",
        `${base}/api/v2/query`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${o.key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ site_id: o.siteId, ...body }),
        },
        o.http,
      )
    ).data.results;

  const months = monthsEnding(o.month, 6);
  const range = (from: Month, to: Month) => [from.firstDay, to.lastDay];

  const byMonth = await query({
    metrics: ["visitors", "pageviews"],
    date_range: range(months[0]!, o.month),
    dimensions: ["time:month"],
  });
  const row = (m: Month) => byMonth.find((r) => r.dimensions[0]?.startsWith(m.id))?.metrics;
  const visitors = months.map((m) => row(m)?.[0] ?? 0);
  const pageviews = months.map((m) => row(m)?.[1] ?? 0);

  // Visitors are unique per period, so the month's own figure (not a sum of days) is asked for.
  const [total] = await query({
    metrics: ["visitors", "pageviews"],
    date_range: range(o.month, o.month),
  });
  const v = total?.metrics[0] ?? 0;
  const pv = total?.metrics[1] ?? 0;

  const top = await query({
    metrics: ["visitors"],
    date_range: range(o.month, o.month),
    dimensions: ["event:page"],
    order_by: [["visitors", "desc"]],
    pagination: { limit: 1 },
  });
  const labels = months.map((m) => m.short);
  const metrics: Metric[] = [
    {
      id: "visitors",
      label: "Website visitors",
      value: v,
      ...d(percentChange(v, visitors.at(-2)!)),
      sparkline: visitors,
    },
    {
      id: "pageviews",
      label: "Pageviews",
      value: pv,
      ...d(percentChange(pv, pageviews.at(-2)!)),
      sparkline: pageviews,
    },
  ];
  const page = top[0];
  if (page?.dimensions[0]) {
    const path = page.dimensions[0];
    metrics.push({
      id: "topPage",
      label: `Top page: ${path.length > 24 ? `${path.slice(0, 23)}…` : path}`,
      value: page.metrics[0] ?? 0,
      suffix: " visitors",
    });
  }
  return {
    metrics,
    series: [
      { id: "visitors", title: "Website visitors by month", labels, values: visitors },
      { id: "pageviews", title: "Pageviews by month", labels, values: pageviews },
    ],
    warnings: [],
  };
}

const d = (delta: number | undefined) => (delta === undefined ? {} : { delta });
