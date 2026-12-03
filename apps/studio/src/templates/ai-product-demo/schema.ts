import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

export const aiProductDemoSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  product: z.object({
    name: z.string().min(1),
    logo: imageSchema.optional(),
    url: z.string().min(1),
  }),
  headline: z.string().min(1).describe("Opening line, e.g. “Ask your data anything”"),
  assistant: z.string().optional().describe('Name in the chat header. Default: "<product> AI"'),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(280) }))
    .min(2)
    .max(6)
    .describe("The conversation; assistant replies stream in word by word"),
  dashboard: z.object({
    title: z.string().min(1).describe("Heading over the result"),
    metrics: z
      .array(
        z.object({
          label: z.string().min(1),
          value: z.string().min(1),
          change: z.number().optional().describe("Percent change"),
        }),
      )
      .max(4),
    bars: z.object({
      title: z.string().min(1),
      data: z
        .array(z.object({ label: z.string(), value: z.number() }))
        .min(2)
        .max(8),
    }),
    line: z.object({
      title: z.string().min(1),
      labels: z.array(z.string()).optional(),
      values: z.array(z.number()).min(2).max(24),
    }),
  }),
  terminal: z
    .object({
      title: z.string().optional().describe('Default: "Or from your terminal"'),
      steps: z
        .array(
          z.object({ command: z.string().min(1), output: z.array(z.string()).max(6).optional() }),
        )
        .min(1)
        .max(4),
    })
    .optional(),
  cta: z.string().optional().describe('Default: "Start for free"'),
});

export type AIProductDemoProps = z.infer<typeof aiProductDemoSchema>;

export const aiProductDemoSample: AIProductDemoProps = {
  theme: "midnight",
  product: { name: "Acme", logo: "templates/logo.svg", url: "acme.dev/ai" },
  headline: "Ask your data anything",
  messages: [
    { role: "user", text: "Which plan grew fastest last quarter?" },
    {
      role: "assistant",
      text: "Team grew fastest: up 38% to $41.9k MRR, mostly from upgrades in the EU. I built a dashboard for it.",
    },
  ],
  dashboard: {
    title: "Built in seconds",
    metrics: [
      { label: "Team MRR", value: "$41.9k", change: 38 },
      { label: "Upgrades", value: "312", change: 21 },
      { label: "Churn", value: "1.6%", change: -0.4 },
    ],
    bars: {
      title: "MRR by plan ($k)",
      data: [
        { label: "Starter", value: 23.5 },
        { label: "Team", value: 41.9 },
        { label: "Enterprise", value: 15.6 },
      ],
    },
    line: {
      title: "Team plan, weekly ($k)",
      labels: ["W1", "W2", "W3", "W4", "W5", "W6"],
      values: [30.2, 31.8, 33.1, 35.9, 38.4, 41.9],
    },
  },
  terminal: {
    steps: [
      { command: 'acme ask "weekly Team MRR" --save', output: ["✓ Saved to Reports / Team MRR"] },
      { command: "acme share team-mrr --slack #growth", output: ["✓ Shared with #growth"] },
    ],
  },
};
