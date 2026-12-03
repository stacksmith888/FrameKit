import { zColor } from "@remotion/zod-types";
import { z } from "zod";

export const aiAssistantSchema = z.object({
  theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
  accent: zColor().optional(),
  product: z.object({
    name: z.string().min(1).max(20),
    assistant: z.string().min(1).max(30),
    url: z.string().min(1).max(40),
  }),
  hook: z.string().min(1).max(40),
  dashboard: z.object({
    /** Always on screen: say if the numbers are sample data. */
    title: z.string().min(1).max(40),
    metrics: z
      .array(
        z.object({
          label: z.string().min(1).max(20),
          value: z.string().min(1).max(12),
          change: z.number().optional(),
        }),
      )
      .min(1)
      .max(4),
    line: z.object({
      title: z.string().min(1).max(30),
      labels: z.array(z.string()).min(2),
      values: z.array(z.number()).min(2),
    }),
    bars: z.object({
      title: z.string().min(1).max(30),
      data: z
        .array(z.object({ label: z.string().min(1).max(14), value: z.number() }))
        .min(2)
        .max(6),
    }),
  }),
  /** The chat, streamed: user and assistant turns. */
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(200) }))
    .min(2)
    .max(6),
  terminal: z.object({
    title: z.string().min(1).max(40),
    steps: z
      .array(
        z.object({
          command: z.string().min(1).max(60),
          output: z.array(z.string().max(60)).max(4),
        }),
      )
      .min(1)
      .max(3),
  }),
  outro: z.string().min(1).max(40),
});

export type AiAssistantProps = z.infer<typeof aiAssistantSchema>;

/** Scenes, in seconds: the hook, dashboard and chat, the terminal, the end card. */
export const SCENES = { hook: 3.5, chat: 16.5, terminal: 7, outro: 3 } as const;
export const SECONDS = SCENES.hook + SCENES.chat + SCENES.terminal + SCENES.outro;
