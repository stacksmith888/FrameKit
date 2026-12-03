// .framekit.json: a repository's brand settings for its videos. scripts/gen-schema.ts publishes
// this as schema/framekit.schema.json (for editor completion); a test keeps the two in step.
import { z } from "zod";
import { THEMES } from "../changelog/template-schema.js";
import { MAX_ITEMS } from "../changelog/props.js";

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
