// The Year in Review video template's props, as the template's own schema defines them
// (apps/studio/src/templates/year-in-review/schema.ts). Mirrored so the published CLI does not
// depend on the studio; template-schema.test.ts fails if the two drift.
import { z } from "zod";
import { THEMES } from "../changelog/template-schema.js";

const kpi = z.object({
  label: z.string().min(1),
  value: z.number().nullable(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  decimals: z.number().int().min(0).max(3).optional(),
  sparkline: z.array(z.number()).min(2).optional(),
});

export const yearInReviewPropsSchema = z.object({
  theme: z.enum(THEMES),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5")
    .optional(),
  company: z.object({
    name: z.string().min(1),
    logo: z.string().min(1).optional(),
  }),
  year: z.string().min(1),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  kpis: z.array(kpi).min(2).max(4),
  growth: z
    .object({
      title: z.string(),
      labels: z.array(z.string()).min(2).max(12),
      series: z
        .array(z.object({ name: z.string(), values: z.array(z.number()) }))
        .min(1)
        .max(3),
      stacked: z.boolean().optional(),
      prefix: z.string().optional(),
    })
    .optional(),
  activity: z
    .object({
      title: z.string(),
      unit: z.string(),
      startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      values: z.array(z.number().min(0)).min(28).max(366),
    })
    .optional(),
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

export type YearInReviewProps = z.infer<typeof yearInReviewPropsSchema>;
