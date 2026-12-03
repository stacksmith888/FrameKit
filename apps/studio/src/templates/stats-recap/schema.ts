import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

const kpiSchema = z.object({
  label: z.string().min(1),
  value: z.number().nullable().describe('null when the metric is unavailable: shown as "—"'),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(3).optional(),
  delta: z.number().optional().describe("Change vs. the previous period"),
  deltaSuffix: z.string().optional().describe('Default "%"'),
  deltaDecimals: z.number().int().min(0).max(3).optional().describe("Default 1"),
  invertDelta: z.boolean().optional().describe("Lower is better (e.g. churn)"),
  sparkline: z.array(z.number()).min(2).optional(),
});

export const statsRecapSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  company: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
  }),
  period: z.string().min(1).describe('e.g. "June 2026"'),
  title: z.string().optional().describe('Default: "<period> in numbers"'),
  subtitle: z.string().optional(),
  kpis: z.array(kpiSchema).min(2).max(4),
  bars: z.object({
    title: z.string(),
    prefix: z.string().optional(),
    suffix: z.string().optional(),
    data: z
      .array(z.object({ label: z.string(), value: z.number() }))
      .min(2)
      .max(12),
  }),
  trend: z.object({
    title: z.string(),
    labels: z.array(z.string()).min(2),
    series: z
      .array(z.object({ name: z.string(), values: z.array(z.number()) }))
      .min(1)
      .max(3),
  }),
  closing: z.object({
    headline: z.string(),
    subline: z.string(),
  }),
});

export type StatsRecapProps = z.infer<typeof statsRecapSchema>;

export const statsRecapSample: StatsRecapProps = {
  theme: "dark",
  company: { name: "Acme Analytics", logo: "templates/logo.svg" },
  period: "June 2026",
  subtitle: "Our monthly update for customers and investors.",
  kpis: [
    {
      label: "Monthly revenue",
      value: 84210,
      prefix: "$",
      delta: 14.2,
      sparkline: [52, 55, 58, 61, 66, 70, 74, 84],
    },
    {
      label: "Active accounts",
      value: 3482,
      delta: 6.8,
      sparkline: [2610, 2740, 2900, 2980, 3110, 3240, 3260, 3482],
    },
    {
      label: "NPS",
      value: 62,
      delta: 4,
      deltaSuffix: " pts",
      deltaDecimals: 0,
      sparkline: [51, 53, 55, 54, 58, 62],
    },
    {
      label: "Logo churn",
      value: 1.8,
      decimals: 1,
      suffix: "%",
      delta: -0.3,
      deltaSuffix: " pts",
      invertDelta: true,
      sparkline: [2.6, 2.5, 2.3, 2.2, 2.1, 1.8],
    },
  ],
  bars: {
    title: "New accounts by month",
    data: [
      { label: "Jan", value: 212 },
      { label: "Feb", value: 248 },
      { label: "Mar", value: 231 },
      { label: "Apr", value: 297 },
      { label: "May", value: 334 },
      { label: "Jun", value: 402 },
    ],
  },
  trend: {
    title: "Revenue vs. costs ($k)",
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    series: [
      { name: "Revenue", values: [58, 61, 66, 70, 74, 84] },
      { name: "Costs", values: [49, 50, 52, 53, 55, 56] },
    ],
  },
  closing: {
    headline: "Thanks for building with us.",
    subline: "Full report at acme-analytics.dev/june",
  },
};
