// What every stats source returns: metrics (KPI candidates) and monthly series (chart
// candidates), all for one calendar month in UTC.

/** A number for the video. `value: null` is "unavailable": shown as "—", never as 0. */
export type Metric = {
  id: MetricId;
  label: string;
  value: number | null;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Change vs. the previous month, in % unless deltaSuffix says otherwise. */
  delta?: number;
  deltaSuffix?: string;
  deltaDecimals?: number;
  /** Lower is better (churn). */
  invertDelta?: boolean;
  /** Monthly values, oldest first, ending with this month. */
  sparkline?: number[];
  /** Why the value is null. */
  note?: string;
};

/** Values per month, oldest first, ending with the requested month. */
export type Series = {
  id: SeriesId;
  title: string;
  labels: string[];
  values: number[];
  prefix?: string;
};

export type SourceResult = {
  metrics: Metric[];
  series: Series[];
  warnings: string[];
  /**
   * Exact totals over the whole window, where adding up the months would be wrong (unique
   * visitors). Only sources asked for a window longer than the default fill it.
   */
  windowTotals?: Partial<Record<MetricId, number>>;
};

/** Months the charts cover by default (stats videos). */
export const DEFAULT_WINDOW = 6;

export const METRIC_IDS = [
  "mrr",
  "newCustomers",
  "churnedCustomers",
  "activeCustomers",
  "visitors",
  "pageviews",
  "topPage",
  "starsGained",
  "stars",
  "releases",
  "mergedPrs",
  "newContributors",
] as const;
export type MetricId = (typeof METRIC_IDS)[number];

export const SERIES_IDS = [
  "mrr",
  "newCustomers",
  "visitors",
  "pageviews",
  "starsGained",
  "stars",
  "mergedPrs",
  "releases",
] as const;
export type SeriesId = (typeof SERIES_IDS)[number];

export const SOURCES = ["github", "stripe", "plausible"] as const;
export type SourceName = (typeof SOURCES)[number];

/** Percent change, or undefined when there is no base to compare with. */
export function percentChange(current: number, previous: number): number | undefined {
  if (!Number.isFinite(previous) || previous === 0) return undefined;
  return Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
}
