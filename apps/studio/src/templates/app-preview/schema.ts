import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

export const appPreviewSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  app: z.object({
    name: z.string().min(1),
    icon: imageSchema.optional().describe("Square app icon. Empty: the name's initials"),
    tagline: z.string().min(1),
    url: z.string().min(1).describe("Where to get the app, e.g. your site's download page"),
    availability: z
      .string()
      .optional()
      .describe('Plain text under the call to action, e.g. "Free on iOS and Android"'),
  }),
  screens: z
    .array(
      z.object({
        screenshot: imageSchema.describe("A phone screenshot (9:19.5 or taller)"),
        caption: z.string().min(1).describe("What this screen does, in a few words"),
      }),
    )
    .min(1)
    .max(5),
  notifications: z
    .array(
      z.object({
        title: z.string().min(1),
        body: z.string().optional(),
        time: z.string().optional(),
      }),
    )
    .max(4)
    .optional()
    .describe("Oldest first; each arrives on top of the last. The app name is the sender"),
  review: z
    .object({
      author: z.string().min(1),
      handle: z.string().optional(),
      avatar: imageSchema.optional(),
      text: z.string().min(1).max(280),
      likes: z.number().int().min(0).optional(),
    })
    .optional()
    .describe("A quote from a user, shown as a generic social post"),
  cta: z.string().optional().describe('Default: "Get the app"'),
});

export type AppPreviewProps = z.infer<typeof appPreviewSchema>;

export const appPreviewSample: AppPreviewProps = {
  theme: "midnight",
  app: {
    name: "Acme Pulse",
    icon: "templates/logo.svg",
    tagline: "Your business, in your pocket.",
    url: "acme.dev/app",
    availability: "Free on iOS and Android",
  },
  screens: [
    { screenshot: "templates/phone-insights.svg", caption: "Insights that write themselves" },
    { screenshot: "templates/phone-revenue.svg", caption: "Revenue, live" },
    { screenshot: "templates/phone-goals.svg", caption: "Goals the whole team can see" },
  ],
  notifications: [
    { title: "Churn risk: 3 accounts", body: "Usage dropped by 40% this week", time: "9m" },
    { title: "Goal reached", body: "Churn is under 2% this month", time: "2m" },
    { title: "Revenue is up 14%", body: "Team plan upgrades in the EU", time: "now" },
  ],
  review: {
    author: "Mira Osei",
    handle: "@mira",
    text: "Checked our numbers from the train this morning with the new Acme Pulse app. The insights tab is scary good. #buildinpublic",
    likes: 1843,
  },
};
