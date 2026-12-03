// .framekit.json: a repository's brand settings for its videos. scripts/gen-schema.ts publishes
// this as schema/framekit.schema.json (for editor completion); a test keeps the two in step.
import { z } from "zod";
import { THEMES } from "../changelog/template-schema.js";
import { MAX_ITEMS } from "../changelog/props.js";
import { METRIC_IDS, SERIES_IDS, SOURCES } from "../stats/types.js";

const unique = <T>(list: T[]) => new Set(list).size === list.length;

const statsSchema = z
  .object({
    sources: z
      .array(z.enum(SOURCES))
      .min(1)
      .refine(unique, "List each source once")
      .optional()
      .describe("Sources to read (default: every one that is set up)"),
    metrics: z
      .array(z.enum(METRIC_IDS))
      .min(2)
      .max(4)
      .refine(unique, "List each metric once")
      .optional()
      .describe(
        'The 2 to 4 numbers in the video, in order. A listed metric that cannot be measured shows "—"',
      ),
    bars: z.enum(SERIES_IDS).optional().describe("Bar chart (default: the first available)"),
    trend: z.enum(SERIES_IDS).optional().describe("Line chart (default: the first available)"),
    currency: z
      .string()
      .regex(/^[a-zA-Z]{3}$/, "A currency code like usd")
      .optional()
      .describe("Stripe: the currency MRR is counted in (default: the one with the most MRR)"),
    plausible: z
      .object({
        siteId: z.string().min(1).optional().describe("Site domain (or PLAUSIBLE_SITE_ID)"),
        baseUrl: z
          .string()
          .url()
          .optional()
          .describe("Self-hosted Plausible address (or PLAUSIBLE_BASE_URL)"),
      })
      .strict()
      .optional(),
    subtitle: z.string().min(1).max(80).optional().describe("Line under the title"),
    closing: z
      .object({
        headline: z.string().min(1).max(60).optional(),
        subline: z.string().min(1).max(80).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

const yearSchema = z
  .object({
    metrics: z
      .array(z.enum(METRIC_IDS))
      .min(2)
      .max(4)
      .refine(unique, "List each metric once")
      .optional()
      .describe(
        "The 2 to 4 numbers in the video (totals for the year, or the value at its end for MRR, stars and paying customers)",
      ),
    trend: z.enum(SERIES_IDS).optional().describe("Area chart (default: the first available)"),
    activity: z
      .enum(["commits", "none"])
      .optional()
      .describe("Calendar heatmap: GitHub commits per day (default), or none"),
    highlights: z
      .array(z.string().min(1).max(60))
      .min(2)
      .max(6)
      .optional()
      .describe('"What we shipped": 2 to 6 short lines (default: no such scene)'),
    subtitle: z.string().min(1).max(80).optional().describe("Line under the title"),
    closing: z
      .object({
        headline: z.string().min(1).max(60).optional(),
        subline: z.string().min(1).max(80).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export const SIZES = ["landscape", "square", "vertical"] as const;
export type SizeName = (typeof SIZES)[number];

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5");

export const brandConfigSchema = z
  .object({
    $schema: z.string().optional().describe("JSON Schema for editor completion"),
    theme: z.enum(THEMES).default("light").describe("Theme preset of the videos"),
    logo: z
      .string()
      .min(1)
      .optional()
      .describe("Logo file, relative to the repository root (SVG, PNG, JPEG or WebP, up to 2 MB)"),
    productName: z
      .string()
      .min(1)
      .max(60)
      .optional()
      .describe("Product name shown in the videos; defaults to the repository name"),
    accentColor: hexColor
      .optional()
      .describe("Brand color (#rrggbb); replaces the theme's primary color"),
    sizes: z
      .array(z.enum(SIZES))
      .min(1)
      .refine((s) => new Set(s).size === s.length, "List each size once")
      .default([...SIZES])
      .describe("Video sizes to render: landscape 1920x1080, square 1080x1080, vertical 1080x1920"),
    fps: z.int().min(24).max(60).default(30).describe("Frames per second"),
    maxItems: z
      .int()
      .min(2)
      .max(MAX_ITEMS)
      .default(MAX_ITEMS)
      .describe('Changes listed before "+ N more"'),
    outro: z
      .object({
        text: z.string().min(1).max(60).optional().describe("Outro headline"),
        url: z
          .string()
          .min(1)
          .optional()
          .describe("Website or changelog URL shown at the end; defaults to the release page"),
      })
      .strict()
      .optional(),
    stats: statsSchema.optional().describe("Monthly stats video (framekit render stats)"),
    year: yearSchema
      .optional()
      .describe("Year in review video (framekit render year); sources as in stats"),
  })
  .strict()
  .describe("FrameKit Automation brand settings");

/** The file as written (defaults optional). */
export type BrandConfigInput = z.input<typeof brandConfigSchema>;
/** With defaults applied. */
export type BrandConfig = z.output<typeof brandConfigSchema>;

/** The JSON Schema of .framekit.json (input form: fields with defaults are optional). */
export function brandJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(brandConfigSchema, { io: "input" }) as Record<string, unknown>;
}
