// Metrics from the sources → the Stats Recap template's props: 2 to 4 KPIs, a bar chart and a
// line chart. Honest numbers: a metric whose source failed is left out (with a warning); a
// metric listed in stats.metrics that cannot be measured shows "—" (value null), never 0.
import type { BrandConfig } from "../config/schema.js";
import type { Month } from "./month.js";
import type { StatsRecapProps } from "./template-schema.js";
import {
  SOURCES,
  type Metric,
  type MetricId,
  type Series,
  type SeriesId,
  type SourceName,
  type SourceResult,
} from "./types.js";

/** Which source measures each metric. */
export const METRIC_SOURCE: Record<MetricId, SourceName> = {
  mrr: "stripe",
  newCustomers: "stripe",
  churnedCustomers: "stripe",
  activeCustomers: "stripe",
  visitors: "plausible",
  pageviews: "plausible",
  topPage: "plausible",
  starsGained: "github",
  stars: "github",
  releases: "github",
  mergedPrs: "github",
  newContributors: "github",
};

const LABELS: Record<MetricId, string> = {
  mrr: "Monthly recurring revenue",
  newCustomers: "New customers",
  churnedCustomers: "Churned customers",
  activeCustomers: "Paying customers",
  visitors: "Website visitors",
  pageviews: "Pageviews",
  topPage: "Top page",
  starsGained: "New GitHub stars",
  stars: "GitHub stars",
  releases: "Releases",
  mergedPrs: "Pull requests merged",
  newContributors: "New contributors",
};

/** KPI order when stats.metrics is not set. */
export const DEFAULT_METRICS: MetricId[] = [
  "mrr",
  "newCustomers",
  "visitors",
  "starsGained",
  "mergedPrs",
  "activeCustomers",
  "pageviews",
  "releases",
  "stars",
  "newContributors",
  "churnedCustomers",
  "topPage",
];
const DEFAULT_BARS: SeriesId[] = [
  "newCustomers",
  "visitors",
  "starsGained",
  "mergedPrs",
  "releases",
  "pageviews",
];
const DEFAULT_TREND: SeriesId[] = [
  "mrr",
  "visitors",
  "stars",
  "mergedPrs",
  "pageviews",
  "starsGained",
];

export type SourceOutcome = SourceResult | { error: string } | { skipped: string };

export type StatsBrand = {
  name: string;
  logo?: string;
  theme: BrandConfig["theme"];
  accent?: string;
  /** Shown at the end when stats.closing.subline is not set. */
  url?: string;
};

export type StatsPropsResult = {
  props: StatsRecapProps;
  /** The KPIs chosen, with ids and notes (for the log and --json). */
  kpis: Metric[];
  bars: SeriesId;
  trend: SeriesId;
  warnings: string[];
};

export function toStatsProps(
  outcomes: Partial<Record<SourceName, SourceOutcome>>,
  {
    month,
    brand,
    stats = {},
    partial = false,
  }: { month: Month; brand: StatsBrand; stats?: BrandConfig["stats"]; partial?: boolean },
): StatsPropsResult {
  const warnings: string[] = [];
  const metrics = new Map<MetricId, Metric>();
  const series = new Map<SeriesId, Series>();
  const failed = new Set<SourceName>();
  for (const source of SOURCES) {
    const o = outcomes[source];
    if (!o) continue;
    if ("error" in o) failed.add(source);
    else if ("metrics" in o) {
      for (const m of o.metrics) metrics.set(m.id, m);
      for (const s of o.series) series.set(s.id, s);
      warnings.push(...o.warnings);
    }
  }

  let kpis: Metric[];
  if (stats?.metrics) {
    kpis = [];
    for (const id of stats.metrics) {
      const m = metrics.get(id);
      if (m) kpis.push(m);
      else if (failed.has(METRIC_SOURCE[id])) {
        warnings.push(`${LABELS[id]} is left out: ${METRIC_SOURCE[id]} failed.`);
      } else {
        const why = outcomes[METRIC_SOURCE[id]];
        kpis.push({
          id,
          label: LABELS[id],
          value: null,
          note: why && "skipped" in why ? why.skipped : `${METRIC_SOURCE[id]} is not set up`,
        });
      }
    }
  } else {
    kpis = DEFAULT_METRICS.map((id) => metrics.get(id))
      .filter((m): m is Metric => m !== undefined && m.value !== null)
      .slice(0, 4);
  }
  for (const k of kpis) {
    if (k.value === null)
      warnings.push(`${k.label} is shown as "—": ${k.note ?? "not available"}.`);
  }
  if (kpis.length < 2) {
    throw new Error(
      `Only ${kpis.length} metric(s) could be measured; the video needs at least 2. Set up another source (see framekit render stats --help).`,
    );
  }

  const pick = (wanted: SeriesId | undefined, order: SeriesId[], avoid?: SeriesId) => {
    if (wanted) {
      if (series.has(wanted)) return wanted;
      warnings.push(`The ${wanted} chart is not available; using another.`);
    }
    return (
      order.find((id) => series.has(id) && id !== avoid) ??
      order.find((id) => series.has(id)) ??
      [...series.keys()].find((id) => id !== avoid) ??
      [...series.keys()][0]
    );
  };
  const trendId = pick(stats?.trend, DEFAULT_TREND);
  const barsId = pick(stats?.bars, DEFAULT_BARS, trendId);
  if (!trendId || !barsId) throw new Error("No source gave monthly numbers for the charts.");
  const bars = series.get(barsId)!;
  const trend = series.get(trendId)!;

  const props: StatsRecapProps = {
    theme: brand.theme,
    ...(brand.accent ? { accent: brand.accent } : {}),
    company: { name: brand.name, ...(brand.logo ? { logo: brand.logo } : {}) },
    period: month.long,
    ...(partial ? { title: `${month.long} so far` } : {}),
    ...(stats?.subtitle ? { subtitle: stats.subtitle } : {}),
    kpis: kpis.map((k) => {
      const { id: _id, note: _note, ...kpi } = k;
      return kpi;
    }),
    bars: {
      title: bars.title,
      ...(bars.prefix ? { prefix: bars.prefix } : {}),
      data: bars.labels.map((label, i) => ({ label, value: bars.values[i] ?? 0 })),
    },
    trend: {
      title: trend.title,
      labels: trend.labels,
      series: [{ name: trend.title, values: trend.values }],
    },
    closing: {
      headline: stats?.closing?.headline ?? "See you next month.",
      subline: stats?.closing?.subline ?? brand.url ?? `${brand.name} · ${month.long}`,
    },
  };
  return { props, kpis, bars: barsId, trend: trendId, warnings };
}
