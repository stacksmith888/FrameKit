// The Changelog video template's props, as the template's own schema defines them
// (apps/studio/src/templates/changelog/schema.ts). Mirrored here because the template's package
// holds Pro source and is never published; template-schema.test.ts fails if the two drift.
import { z } from "zod";

/** The kit's theme presets (@framekit/kit/theme presetNames). */
export const THEMES = ["light", "dark", "midnight", "sunset", "mono"] as const;
export type ThemeName = (typeof THEMES)[number];

const image = z.string().min(1);

const highlight = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("toast"),
    title: z.string().min(1),
    caption: z.string(),
    toastTitle: z.string().min(1),
    toastDescription: z.string(),
    variant: z.enum(["success", "info", "warning", "error"]),
  }),
  z.object({
    kind: z.literal("phone"),
    title: z.string().min(1),
    caption: z.string(),
    screenshot: image,
  }),
]);

export const changelogPropsSchema = z.object({
  theme: z.enum(THEMES),
  accent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #4f46e5")
    .optional(),
  product: z.object({
    name: z.string().min(1),
    logo: image.optional(),
    url: z.string(),
  }),
  version: z.string().min(1),
  date: z.string(),
  changes: z
    .array(
      z.object({
        type: z.enum(["new", "improved", "fixed", "more"]),
        title: z.string().min(1),
        description: z.string().optional(),
      }),
    )
    .min(2)
    .max(7),
  highlights: z.array(highlight).min(1).max(3),
  outro: z.object({ headline: z.string() }),
});

export type ChangelogProps = z.infer<typeof changelogPropsSchema>;
