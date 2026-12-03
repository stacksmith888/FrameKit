import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

export const milestoneCelebrationSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  company: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
  }),
  milestone: z.object({
    value: z.number().positive().describe("The number reached, e.g. 10000"),
    from: z.number().min(0).optional().describe("Where the count-up starts. Default: 0"),
    label: z.string().min(1).describe('What was counted, e.g. "customers"'),
    prefix: z.string().optional(),
    suffix: z.string().optional(),
    eyebrow: z.string().optional().describe('Small line above the number, e.g. "We just passed"'),
  }),
  headline: z.string().min(1).describe("The message after the number"),
  emphasis: z.array(z.string().min(1)).max(6).optional().describe("Headline words to color"),
  subline: z.string().optional(),
  map: z
    .object({
      title: z.string(),
      pins: z
        .array(
          z.object({
            label: z.string().min(1),
            lon: z.number().min(-180).max(180),
            lat: z.number().min(-90).max(90),
            detail: z.string().optional(),
          }),
        )
        .min(2)
        .max(12),
    })
    .optional()
    .describe("MapPins scene of where they are; left out without pins"),
  thanks: z.object({
    headline: z.string(),
    subline: z.string(),
  }),
  confetti: z.boolean().optional().describe("Seeded confetti bursts. Default true"),
  seed: z.string().optional().describe("Confetti pattern: change it for another one"),
});

export type MilestoneCelebrationProps = z.infer<typeof milestoneCelebrationSchema>;

export const milestoneCelebrationSample: MilestoneCelebrationProps = {
  theme: "midnight",
  company: { name: "Acme Analytics", logo: "templates/logo.svg" },
  milestone: {
    value: 10000,
    label: "customers",
    eyebrow: "We just passed",
  },
  headline: "Ten thousand teams now ship with Acme.",
  emphasis: ["Ten", "thousand"],
  subline: "From a two-person side project to customers in 64 countries.",
  map: {
    title: "Where our customers are",
    pins: [
      { label: "San Francisco", lon: -122.42, lat: 37.77, detail: "HQ" },
      { label: "São Paulo", lon: -46.63, lat: -23.55, detail: "430" },
      { label: "London", lon: -0.13, lat: 51.51, detail: "1,520" },
      { label: "Nairobi", lon: 36.82, lat: -1.29, detail: "260" },
      { label: "Bangalore", lon: 77.59, lat: 12.97, detail: "710" },
      { label: "Tokyo", lon: 139.69, lat: 35.69, detail: "640" },
      { label: "Sydney", lon: 151.21, lat: -33.87, detail: "380" },
    ],
  },
  thanks: {
    headline: "Thank you for building with us.",
    subline: "acme-analytics.dev",
  },
  confetti: true,
  seed: "milestone",
};
