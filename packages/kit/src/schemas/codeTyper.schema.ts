import { z } from "zod";
import { defineProps, zLongText, zSeed } from "./shared.js";

export const codeTyperSchema = z.object({
  code: zLongText(),
  language: z.enum(["tsx", "ts", "js", "jsx", "bash", "json", "css", "text"]).default("tsx"),
  filename: z.string().optional(),
  showLineNumbers: z.boolean().default(true),
  cursor: z.boolean().default(true),
  humanize: z.boolean().default(true),
  seed: zSeed().default(1),
});

export const codeTyperProps = defineProps({
  component: "CodeTyper",
  schema: codeTyperSchema,
  defaults: {
    filename: "Launch.tsx",
    language: "tsx",
    code: [
      'import { BarChart } from "@framekit/kit/remotion";',
      "",
      "// Same component, rendered frame by frame.",
      "export const Launch = () => (",
      "  <BarChart data={signups} durationInFrames={60} />",
      ");",
    ].join("\n"),
  },
  timing: { duration: 4.4, delay: 0.1 },
  meta: {
    code: { label: "Code", group: "Content", control: "textarea" },
    language: { label: "Language", group: "Content" },
    filename: { label: "File name", group: "Content" },
    showLineNumbers: { label: "Line numbers", group: "Style" },
    cursor: { label: "Cursor", group: "Style" },
    humanize: { label: "Human rhythm", group: "Timing" },
    seed: { label: "Rhythm seed", group: "Timing", range: [0, 100], step: 1 },
  },
});
