import { z } from "zod";
import { imageSchema, themeSchema } from "../shared/template";

export const productLaunchSchema = z.object({
  theme: themeSchema,
  product: z.object({
    name: z.string().min(1).describe("Product name"),
    tagline: z.string().describe("Shown under the logo in the outro"),
    logo: imageSchema.optional(),
    url: z.string().describe("Website shown in the outro, without https://"),
  }),
  intro: z.object({
    eyebrow: z.string(),
    title: z.string().min(1),
    subtitle: z.string(),
  }),
  demo: z.object({
    caption: z.string().describe("Headline shown next to the browser"),
    url: z.string().describe("Address bar text"),
    screenshot: imageSchema.describe("Product screenshot, ideally 4:5 or taller"),
    prompt: z.string().min(1).describe("Text typed into the input"),
    placeholder: z.string(),
    buttonLabel: z.string().min(1).max(14),
    toastTitle: z.string(),
    toastDescription: z.string(),
  }),
  features: z.object({
    title: z.string(),
    items: z.array(z.string().min(1)).min(2).max(6),
  }),
  outro: z.object({
    headline: z.string(),
    cta: z.string().min(1).max(24).describe("Button text"),
  }),
});

export type ProductLaunchProps = z.infer<typeof productLaunchSchema>;

export const productLaunchSample: ProductLaunchProps = {
  theme: "midnight",
  product: {
    name: "Acme Analytics",
    tagline: "Answers, not dashboards.",
    logo: "templates/logo.svg",
    url: "acme-analytics.dev",
  },
  intro: {
    eyebrow: "Introducing",
    title: "Acme Analytics 3.0",
    subtitle: "Ask your data anything. Get a chart in seconds.",
  },
  demo: {
    caption: "Type a question. Get the answer.",
    url: "app.acme-analytics.dev/overview",
    screenshot: "templates/dashboard.svg",
    prompt: "Which plans grew fastest last quarter?",
    placeholder: "Ask Acme anything…",
    buttonLabel: "Ask",
    toastTitle: "Report ready",
    toastDescription: "Team plan grew 41% in Q2, led by EU accounts.",
  },
  features: {
    title: "Everything in 3.0",
    items: [
      "Plain-English questions over all your data",
      "Charts that update live as numbers change",
      "Scheduled reports to Slack and email",
      "Row-level permissions for every workspace",
      "SOC 2 Type II, hosted in the EU or US",
    ],
  },
  outro: {
    headline: "Start free today",
    cta: "Try it free",
  },
};
