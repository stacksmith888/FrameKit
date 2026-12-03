import { z } from "zod";
import { defineProps } from "./shared.js";

export const terminalTyperSchema = z.object({
  steps: z
    .array(
      z.object({
        command: z.string().min(1),
        output: z.array(z.string()).max(12).optional(),
      }),
    )
    .min(1)
    .max(8),
  prompt: z.string().default("$"),
  title: z.string().default("Terminal"),
  showTitleBar: z.boolean().default(true),
  height: z.string().default("14em"),
  ariaLabel: z.string().optional(),
});

export const terminalTyperProps = defineProps({
  component: "TerminalTyper",
  schema: terminalTyperSchema,
  defaults: {
    title: "~/acme",
    steps: [
      {
        command: "npx acme init",
        output: ["✓ Found a Next.js app", "✓ Wrote acme.config.ts", "✓ Added 3 scripts"],
      },
      {
        command: "npm run acme:deploy",
        output: ["Building…", "✓ Deployed to acme.app/demo in 4.2s"],
      },
    ],
  },
  timing: { duration: 5, delay: 0.1 },
  meta: {
    steps: { label: "Commands", group: "Content" },
    "steps[].command": { label: "Command" },
    "steps[].output": { label: "Output lines", help: "Start a line with ✓ or ✗ to color it" },
    prompt: { label: "Prompt", group: "Content" },
    title: { label: "Window title", group: "Content" },
    showTitleBar: { label: "Title bar", group: "Style" },
    height: { label: "Screen height", group: "Style" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
