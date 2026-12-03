import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

/** A part of the screenshot, as fractions of its visible 16:10 area (0..1 from the top left). */
export const highlightSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0.01).max(1),
  height: z.number().min(0.01).max(1),
  label: z.string().min(1).describe("Short caption, e.g. “One-click export”"),
  detail: z.string().optional().describe("One sentence shown while the camera holds on it"),
});

export const featureSpotlightSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  product: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
    url: z.string().min(1).describe("Shown in the address bar and the closing call to action"),
  }),
  feature: z.object({
    name: z.string().min(1).describe("The feature, as the headline"),
    tagline: z.string().optional().describe("One line under the headline"),
  }),
  screenshot: imageSchema.describe("A 16:10 screenshot of the feature (top part is used)"),
  highlights: z
    .array(highlightSchema)
    .min(1)
    .max(6)
    .describe("Spotlit one by one, then toured by the camera in the same order"),
  cta: z.string().optional().describe('Default: "Try it today"'),
});

export type FeatureSpotlightProps = z.infer<typeof featureSpotlightSchema>;

export const featureSpotlightSample: FeatureSpotlightProps = {
  theme: "midnight",
  product: { name: "Acme Analytics", logo: "templates/logo.svg", url: "acme.dev/reports" },
  feature: { name: "Live reports", tagline: "Every number updates while you watch." },
  screenshot: "templates/dashboard.svg",
  highlights: [
    {
      x: 0.18,
      y: 0.14,
      width: 0.8,
      height: 0.16,
      label: "Every KPI at a glance",
      detail: "Revenue, accounts, sessions and churn, refreshed every minute.",
    },
    {
      x: 0.18,
      y: 0.33,
      width: 0.8,
      height: 0.58,
      label: "Trends you can read",
      detail: "Daily revenue with the last month for comparison.",
    },
    {
      x: 0.85,
      y: 0.02,
      width: 0.13,
      height: 0.07,
      label: "One-click export",
      detail: "Send the report to your team as a PDF or CSV.",
    },
  ],
};
