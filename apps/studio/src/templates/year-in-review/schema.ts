import { sampleDailyCounts } from "@framekit/kit/schemas/contributionHeatmap.schema";
import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

const kpiSchema = z.object({
  label: z.string().min(1),
  value: z.number().nullable().describe('null when the metric is unavailable: shown as "—"'),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(3).optional(),
  sparkline: z.array(z.number()).min(2).optional().describe("One value per month"),
});

export const yearInReviewSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  company: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
  }),
  year: z.string().min(1).describe('e.g. "2026", or "2026 so far"'),
  title: z.string().optional().describe('Default: "<year> in review"'),
  subtitle: z.string().optional(),
  kpis: z.array(kpiSchema).min(2).max(4),
  growth: z
    .object({
      title: z.string(),
      labels: z.array(z.string()).min(2).max(12),
      series: z
        .array(z.object({ name: z.string(), values: z.array(z.number()) }))
        .min(1)
        .max(3),
      stacked: z.boolean().optional().describe("Default true"),
      prefix: z.string().optional(),
    })
    .optional()
    .describe("AreaChart scene; left out without data"),
  activity: z
    .object({
      title: z.string(),
      unit: z.string().describe('What is counted, e.g. "commits"'),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      values: z.array(z.number().min(0)).min(28).max(366).describe("One count per day"),
    })
    .optional()
    .describe("ContributionHeatmap scene; left out without data"),
  highlights: z
    .object({
      title: z.string(),
      items: z.array(z.string().min(1)).min(2).max(6),
    })
    .optional(),
  thanks: z.object({
    headline: z.string(),
    subline: z.string(),
  }),
});

export type YearInReviewProps = z.infer<typeof yearInReviewSchema>;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const yearInReviewSample: YearInReviewProps = {
  theme: "midnight",
  company: { name: "Acme Analytics", logo: "templates/logo.svg" },
  year: "2026",
  subtitle: "Twelve months of shipping, together with you.",
  kpis: [
    {
      label: "Monthly revenue",
      value: 128400,
      prefix: "$",
      sparkline: [52, 55, 58, 61, 66, 70, 74, 84, 92, 104, 117, 128],
    },
    {
      label: "Customers",
      value: 4870,
      sparkline: [2610, 2740, 2900, 2980, 3110, 3240, 3460, 3720, 3980, 4270, 4560, 4870],
    },
    {
      label: "Releases",
      value: 38,
      sparkline: [2, 3, 4, 3, 2, 4, 3, 2, 4, 3, 4, 4],
    },
    {
      label: "p95 latency",
      value: 182,
      suffix: " ms",
      sparkline: [260, 248, 251, 230, 236, 214, 205, 199, 201, 190, 186, 182],
    },
  ],
  growth: {
    title: "Active workspaces by plan",
    labels: MONTHS,
    series: [
      {
        name: "Free",
        values: [820, 910, 960, 1100, 1180, 1240, 1310, 1390, 1500, 1580, 1660, 1750],
      },
      { name: "Pro", values: [210, 240, 290, 330, 380, 450, 500, 570, 640, 700, 790, 860] },
      { name: "Team", values: [40, 55, 70, 90, 120, 150, 170, 210, 240, 290, 330, 380] },
    ],
  },
  activity: {
    title: "A year of commits",
    unit: "commits",
    startDate: "2026-01-01",
    values: sampleDailyCounts(),
  },
  highlights: {
    title: "What we shipped",
    items: [
      "Dashboards you can share with a link",
      "SSO and audit logs for every team",
      "A 3× faster query engine",
      "The public API, with SDKs for 4 languages",
    ],
  },
  thanks: {
    headline: "Thank you for an incredible year.",
    subline: "See you in 2027 · acme-analytics.dev",
  },
};
