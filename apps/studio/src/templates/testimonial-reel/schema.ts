import { z } from "zod";
import { imageSchema, themeSchema } from "../shared/template";

const testimonialSchema = z
  .object({
    quote: z.string().min(1).describe("Without quotation marks"),
    highlight: z.array(z.string().min(1)).max(3).describe("Phrases of the quote to highlight"),
    name: z.string().min(1),
    role: z.string().describe('e.g. "Head of Growth"'),
    avatar: imageSchema.optional(),
    company: z.string().min(1).describe("Shown in the lower third"),
    result: z.string().describe('Outcome shown under the company, e.g. "Saved 20 h a month"'),
  })
  .superRefine((t, ctx) => {
    t.highlight.forEach((h, i) => {
      if (!t.quote.includes(h))
        ctx.addIssue({
          code: "custom",
          path: ["highlight", i],
          message: `"${h}" does not appear in the quote`,
        });
    });
  });

export const testimonialReelSchema = z.object({
  theme: themeSchema,
  brand: z.object({ name: z.string().min(1), logo: imageSchema.optional() }),
  intro: z.object({ eyebrow: z.string(), title: z.string().min(1) }),
  testimonials: z.array(testimonialSchema).min(2).max(3),
  outro: z.object({ headline: z.string(), url: z.string() }),
});

export type TestimonialReelProps = z.infer<typeof testimonialReelSchema>;
export type Testimonial = TestimonialReelProps["testimonials"][number];

export const testimonialReelSample: TestimonialReelProps = {
  theme: "sunset",
  brand: { name: "Acme Analytics", logo: "templates/logo.svg" },
  intro: { eyebrow: "Customer stories", title: "Teams that stopped guessing" },
  testimonials: [
    {
      quote:
        "We used to wait a week for a revenue report. Now our whole team asks Acme and gets the answer before standup.",
      highlight: ["before standup"],
      name: "Ada Park",
      role: "Head of Growth",
      avatar: "templates/avatar-ada.svg",
      company: "Northwind Traders",
      result: "Reports in minutes, not a week",
    },
    {
      quote:
        "Acme caught a churn spike two weeks before renewals. That one alert paid for the next three years.",
      highlight: ["two weeks before renewals"],
      name: "Marcus Okafor",
      role: "VP Customer Success",
      avatar: "templates/avatar-marcus.svg",
      company: "Globex",
      result: "Churn down 31% in two quarters",
    },
    {
      quote:
        "Setup took an afternoon. Our analysts finally work on questions instead of maintaining dashboards.",
      highlight: ["an afternoon"],
      name: "Lin Wei",
      role: "Data Lead",
      avatar: "templates/avatar-lin.svg",
      company: "Initech",
      result: "40 dashboards retired",
    },
  ],
  outro: { headline: "Join 3,400 teams using Acme", url: "acme-analytics.dev" },
};
