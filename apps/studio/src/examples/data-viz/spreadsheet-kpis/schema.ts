import { zColor } from "@remotion/zod-types";
import { z } from "zod";

/** One row of the CSV: a month of metrics. Numbers arrive as text and are converted. */
export const metricsRowSchema = z.object({
  month: z.string().min(1).max(12),
  revenue_starter: z.coerce.number().min(0),
  revenue_team: z.coerce.number().min(0),
  revenue_enterprise: z.coerce.number().min(0),
  active_users: z.coerce.number().int().min(0),
  churn_pct: z.coerce.number().min(0).max(100),
  signups: z.coerce.number().int().min(0),
});

export type MetricsRow = z.infer<typeof metricsRowSchema>;

export const spreadsheetKpisSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  company: z.string().min(1).max(30),
  title: z.string().min(1).max(40),
  /** Always on screen: invented numbers must say so. */
  dataNote: z.string().min(1).max(60),
  currency: z.string().max(3),
  /** The spreadsheet export, in this example's folder (served from public/ when rendering). */
  csvFile: z.string().regex(/^[\w.-]+\.csv$/, "a .csv file name"),
  /** Filled from csvFile by calculateMetadata; give rows here to skip the file. */
  rows: z.array(metricsRowSchema).min(2).max(36).optional(),
});

export type SpreadsheetKpisProps = z.infer<typeof spreadsheetKpisSchema>;

export const SECONDS = 20;
/** When the chart scene replaces the KPI cards. */
export const CHART_FROM_SECONDS = 8.5;

const total = (r: MetricsRow) => r.revenue_starter + r.revenue_team + r.revenue_enterprise;
const change = (now: number, before: number) =>
  before === 0 ? 0 : ((now - before) / before) * 100;

/** The headline numbers: the last month against the one before. */
export function kpisOf(rows: MetricsRow[]) {
  const last = rows.at(-1)!;
  const prev = rows.at(-2)!;
  return {
    month: last.month,
    prevMonth: prev.month,
    mrr: { value: total(last), delta: change(total(last), total(prev)), trend: rows.map(total) },
    users: {
      value: last.active_users,
      delta: change(last.active_users, prev.active_users),
      trend: rows.map((r) => r.active_users),
    },
    churn: {
      value: last.churn_pct,
      delta: last.churn_pct - prev.churn_pct,
      trend: rows.map((r) => r.churn_pct),
    },
  };
}

/** Reads the CSV text into rows, naming the line of the first bad value. */
export function rowsFromCsv(records: Record<string, string>[]): MetricsRow[] {
  return records.map((r, i) => {
    const parsed = metricsRowSchema.safeParse(r);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]!;
      throw new Error(`CSV line ${i + 2}, ${String(issue.path[0])}: ${issue.message}`);
    }
    return parsed.data;
  });
}
