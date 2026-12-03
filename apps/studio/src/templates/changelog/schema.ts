import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

/** "more" is a summary line without a tag, e.g. "+ 3 more". */
export const changeTypes = ["new", "improved", "fixed", "more"] as const;

const highlightSchema = z.discriminatedUnion("kind", [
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
    screenshot: imageSchema.describe("Phone screenshot, about 9:19.5 or taller"),
  }),
]);

export const changelogSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  product: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
    url: z.string().describe("Changelog or website URL, without https://"),
  }),
  version: z.string().min(1).describe('e.g. "2.4"'),
  date: z.string().describe('e.g. "June 30, 2026"'),
  changes: z
    .array(
      z.object({
        type: z.enum(changeTypes),
        title: z.string().min(1),
        description: z.string().optional(),
      }),
    )
    .min(2)
    .max(7),
  highlights: z.array(highlightSchema).min(1).max(3),
  outro: z.object({ headline: z.string() }),
});

export type ChangelogProps = z.infer<typeof changelogSchema>;
export type ChangelogHighlight = ChangelogProps["highlights"][number];

export const changelogSample: ChangelogProps = {
  theme: "light",
  product: {
    name: "Acme Analytics",
    logo: "templates/logo.svg",
    url: "acme-analytics.dev/changelog",
  },
  version: "3.1",
  date: "June 30, 2026",
  changes: [
    {
      type: "new",
      title: "Ask in plain English",
      description: "Type a question, get a chart.",
    },
    { type: "new", title: "Mobile insights feed", description: "Your key changes, every morning." },
    { type: "improved", title: "Dashboards load 3x faster", description: "Median 120 ms." },
    { type: "improved", title: "CSV export keeps your filters" },
    { type: "fixed", title: "Time zones in scheduled reports" },
  ],
  highlights: [
    {
      kind: "toast",
      title: "Alerts that explain themselves",
      caption: "Every alert now says what changed and why.",
      toastTitle: "Churn risk: Globex",
      toastDescription: "Usage dropped 42% this week, mostly in the Reports tab.",
      variant: "warning",
    },
    {
      kind: "phone",
      title: "Insights on your phone",
      caption: "A daily feed of what moved, on iOS and Android.",
      screenshot: "templates/phone-insights.svg",
    },
  ],
  outro: { headline: "Update now. It's free." },
};
