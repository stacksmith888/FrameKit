// Monthly numbers for a year (from the stats sources) → the Year in Review template's props.
// KPIs are the year's totals for counts (new customers, merged PRs, visitors…) and the value at
// the year's end for levels (MRR, stars, paying customers). Honest numbers as in stats: a failed
// source is left out with a warning; a listed metric that cannot be measured shows "—".
import type { BrandConfig } from "../config/schema.js";
import type { DailyCounts } from "../stats/github.js";
import type { Month } from "../stats/month.js";
import { METRIC_SOURCE, type SourceOutcome, type StatsBrand } from "../stats/props.js";
import {
  SOURCES,
  type Metric,
  type MetricId,
  type Series,
  type SeriesId,
  type SourceName,
} from "../stats/types.js";
import type { YearInReviewProps } from "./template-schema.js";

/** Metrics that are a level at a point in time: the year shows the value at its end. */
const LEVELS = new Set<MetricId>(["mrr", "stars", "activeCustomers"]);
/** Monthly-only metrics: they make no sense for a year. */
const MONTHLY_ONLY = new Set<MetricId>(["topPage", "newContributors"]);

const YEAR_LABELS: Partial<Record<MetricId, string>> = {
  mrr: "Monthly recurring revenue",
  newCustomers: "New customers",
  churnedCustomers: "Churned customers",
  activeCustomers: "Paying customers",
  visitors: "Website visitors",
  pageviews: "Pageviews",
  starsGained: "New GitHub stars",
  stars: "GitHub stars",
  releases: "Releases",
  mergedPrs: "Pull requests merged",
};

export const DEFAULT_YEAR_METRICS: MetricId[] = [
  "mrr",
  "newCustomers",
  "visitors",
  "starsGained",
  "mergedPrs",
  "releases",
  "activeCustomers",
  "stars",
  "pageviews",
];
const DEFAULT_TREND: SeriesId[] = ["mrr", "visitors", "stars", "mergedPrs", "pageviews"];

export type YearPropsResult = {
  props: YearInReviewProps;
  kpis: Metric[];
  warnings: string[];
};

export function toYearProps(
  outcomes: Partial<Record<SourceName, SourceOutcome>>,
  {
    year,
    months,
    brand,
    config = {},
    partial = false,
    commits,
  }: {
    year: number;
    /** The months covered, oldest first. */
    months: Month[];
    brand: StatsBrand;
    config?: BrandConfig["year"];
    partial?: boolean;
    /** GitHub commits per day, for the heatmap. */
    commits?: DailyCounts;
  },
): YearPropsResult {
  const warnings: string[] = [];
  const metrics = new Map<MetricId, Metric>();
  const series = new Map<SeriesId, Series>();
  const failed = new Set<SourceName>();
  for (const source of SOURCES) {
    const o = outcomes[source];
    if (!o) continue;
    if ("error" in o) failed.add(source);
    else if ("metrics" in o) {
      for (const m of o.metrics) {
        if (MONTHLY_ONLY.has(m.id)) continue;
        metrics.set(m.id, toYearMetric(m, o.windowTotals?.[m.id]));
      }
      for (const s of o.series) series.set(s.id, s);
      warnings.push(...o.warnings);
    }
  }

  let kpis: Metric[];
  if (config?.metrics) {
    kpis = [];
    for (const id of config.metrics) {
      const m = metrics.get(id);
      const label = YEAR_LABELS[id] ?? id;
      if (MONTHLY_ONLY.has(id)) {
        warnings.push(`${id} is a monthly number; it is left out of the year video.`);
      } else if (m) kpis.push(m);
      else if (failed.has(METRIC_SOURCE[id])) {
        warnings.push(`${label} is left out: ${METRIC_SOURCE[id]} failed.`);
      } else {
        const why = outcomes[METRIC_SOURCE[id]];
        kpis.push({
          id,
          label,
          value: null,
          note: why && "skipped" in why ? why.skipped : `${METRIC_SOURCE[id]} is not set up`,
        });
      }
    }
  } else {
    kpis = DEFAULT_YEAR_METRICS.map((id) => metrics.get(id))
      .filter((m): m is Metric => m !== undefined && m.value !== null)
      .slice(0, 4);
  }
  for (const k of kpis) {
    if (k.value === null)
      warnings.push(`${k.label} is shown as "—": ${k.note ?? "not available"}.`);
  }
  if (kpis.length < 2) {
    throw new Error(
      `Only ${kpis.length} metric(s) could be measured; the video needs at least 2. Set up another source (see framekit render year --help).`,
    );
  }

  let trendId: SeriesId | undefined;
  if (config?.trend) {
    if (series.has(config.trend)) trendId = config.trend;
    else warnings.push(`The ${config.trend} chart is not available; using another.`);
  }
  trendId ??= DEFAULT_TREND.find((id) => series.has(id)) ?? [...series.keys()][0];
  const trend = trendId ? series.get(trendId) : undefined;

  const yearText = partial ? `${year} so far` : String(year);
  const activity =
    config?.activity !== "none" && commits && commits.values.length >= 28
      ? {
          title: partial ? `${year} in commits, so far` : `A year of commits`,
          unit: "commits",
          startDate: commits.startDate,
          values: commits.values,
        }
      : undefined;
  if (commits?.truncated) {
    warnings.push("More commits than the CLI reads (5,000): the heatmap's later days are low.");
  }

  const props: YearInReviewProps = {
    theme: brand.theme,
    ...(brand.accent ? { accent: brand.accent } : {}),
    company: { name: brand.name, ...(brand.logo ? { logo: brand.logo } : {}) },
    year: String(year),
    ...(partial ? { title: `${year} so far` } : {}),
    ...(config?.subtitle ? { subtitle: config.subtitle } : {}),
    kpis: kpis.map((k) => ({
      label: k.label,
      value: k.value,
      ...(k.prefix ? { prefix: k.prefix } : {}),
      ...(k.suffix ? { suffix: k.suffix } : {}),
      ...(k.decimals !== undefined ? { decimals: k.decimals } : {}),
      ...(k.sparkline && k.sparkline.length >= 2 ? { sparkline: k.sparkline } : {}),
    })),
    ...(trend && trend.values.length >= 2
      ? {
          growth: {
            title: trend.title,
            labels: trend.labels.slice(-12),
            series: [{ name: trend.title, values: trend.values.slice(-12) }],
            ...(trend.prefix ? { prefix: trend.prefix } : {}),
          },
        }
      : {}),
    ...(activity ? { activity } : {}),
    ...(config?.highlights
      ? { highlights: { title: "What we shipped", items: config.highlights } }
      : {}),
    thanks: {
      headline: config?.closing?.headline ?? "Thank you for an incredible year.",
      subline:
        config?.closing?.subline ??
        brand.url ??
        `${brand.name} · ${yearText}${months.length < 12 ? ` (${months[0]!.short}–${months.at(-1)!.short})` : ""}`,
    },
  };
  return { props, kpis, warnings };
}

/** A monthly metric (with a sparkline over the year) as a number for the whole year. */
export function toYearMetric(m: Metric, windowTotal?: number): Metric {
  const label = YEAR_LABELS[m.id] ?? m.label;
  const { delta: _d, deltaSuffix: _s, deltaDecimals: _dd, ...rest } = m;
  if (m.value === null || LEVELS.has(m.id)) return { ...rest, label };
  const total = windowTotal ?? (m.sparkline ? m.sparkline.reduce((a, b) => a + b, 0) : m.value);
  return { ...rest, label, value: total };
}
