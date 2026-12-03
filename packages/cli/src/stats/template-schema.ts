// The Stats Recap video template's props, as the template's own schema defines them
// (apps/studio/src/templates/stats-recap/schema.ts). Mirrored because the template is Pro
// source; template-schema.test.ts fails if the two drift.
import { z } from "zod";
import { THEMES } from "../changelog/template-schema.js";

const kpi = z.object({
  label: z.string().min(1),
  value: z.number().nullable(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(3).optional(),
  delta: z.number().optional(),
  deltaSuffix: z.string().optional(),
  deltaDecimals: z.number().int().min(0).max(3).optional(),
  invertDelta: z.boolean().optional(),
  sparkline: z.array(z.number()).min(2).optional(),
});

export const statsRecapPropsSchema = z.object({
  theme: z.enum(THEMES),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5")
    .optional(),
  company: z.object({
    name: z.string().min(1),
    logo: z.string().min(1).optional(),
  }),
  period: z.string().min(1),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  kpis: z.array(kpi).min(2).max(4),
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

export type StatsRecapProps = z.infer<typeof statsRecapPropsSchema>;
