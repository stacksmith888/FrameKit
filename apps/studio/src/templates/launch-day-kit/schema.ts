import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

export const launchDayKitSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  product: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
    tagline: z.string().min(1).describe("One line: what it does, for whom"),
    url: z.string().min(1),
    screenshot: imageSchema.describe("A 16:10 screenshot (the top part is used)"),
  }),
  launch: z
    .object({
      headline: z.string().optional().describe('Default: "Launching today"'),
      date: z.string().optional().describe('e.g. "Tuesday, May 12"'),
      offer: z.string().optional().describe('e.g. "50% off for launch week"'),
    })
    .default({}),
  highlights: z
    .array(
      z.object({
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
        width: z.number().min(0.01).max(1),
        height: z.number().min(0.01).max(1),
        label: z.string().min(1),
      }),
    )
    .min(1)
    .max(4)
    .describe("Parts of the screenshot the camera visits, as fractions of its 16:10 area"),
  features: z.array(z.string().min(1)).min(2).max(5),
  testimonial: z
    .object({
      quote: z.string().min(1).max(240),
      author: z.string().min(1),
      role: z.string().optional(),
      avatar: imageSchema.optional(),
    })
    .optional(),
  cta: z.string().optional().describe('Default: "Support our launch"'),
});

export type LaunchDayKitProps = z.infer<typeof launchDayKitSchema>;

export const launchDayKitSample: LaunchDayKitProps = {
  theme: "midnight",
  product: {
    name: "Acme Analytics",
    logo: "templates/logo.svg",
    tagline: "Reports that write themselves, for teams without a data person.",
    url: "acme.dev",
    screenshot: "templates/dashboard.svg",
  },
  launch: { date: "Tuesday, May 12", offer: "50% off for launch week" },
  highlights: [
    { x: 0.18, y: 0.14, width: 0.8, height: 0.16, label: "Every KPI at a glance" },
    { x: 0.18, y: 0.33, width: 0.8, height: 0.58, label: "Trends you can read" },
    { x: 0.85, y: 0.02, width: 0.13, height: 0.07, label: "One-click export" },
  ],
  features: [
    "Connects to your database in two minutes",
    "Weekly reports written in plain language",
    "Alerts when a number moves",
    "Free for teams up to five",
  ],
  testimonial: {
    quote:
      "We replaced three spreadsheets and a Monday meeting. The weekly report is the first thing I read.",
    author: "Lin Wei",
    role: "Head of Operations",
    avatar: "templates/avatar-lin.svg",
  },
};
