import { zColor } from "@remotion/zod-types";
import { z } from "zod";

const note = z.object({
  title: z.string().min(1).max(32),
  /** First line, shown in the list. */
  snippet: z.string().min(1).max(60),
  /** The note's text, shown in the editor when it's opened. */
  body: z.array(z.string().min(1).max(90)).min(1).max(5),
  tag: z.string().min(1).max(14),
});

export const saasLaunchSchema = z
  .object({
    theme: z.enum(["light", "dark", "midnight", "sunset", "mono"]),
    accent: zColor().optional(),
    brand: z.object({
      name: z.string().min(1).max(20),
      url: z.string().min(1).max(40),
      tagline: z.string().min(1).max(50),
    }),
    /** The opening line; words in `hookEmphasis` are colored. */
    hook: z.string().min(1).max(50),
    hookEmphasis: z.array(z.string()).max(4),
    /** The notes in the app's sidebar. */
    notes: z.array(note).min(2).max(6),
    /** What the cursor types into the search; it must match at least one note. */
    searchQuery: z.string().min(1).max(24),
    features: z.array(z.string().min(1).max(44)).min(2).max(5),
    cta: z.string().min(1).max(24),
  })
  .superRefine((p, ctx) => {
    if (matchingNotes(p).length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["searchQuery"],
        message: `"${p.searchQuery}" matches no note's title or snippet`,
      });
    }
  });

export type SaasLaunchProps = z.infer<typeof saasLaunchSchema>;
export type Note = z.infer<typeof note>;

/** Notes whose title or snippet contains every word of the search. */
export function matchingNotes(p: Pick<SaasLaunchProps, "notes" | "searchQuery">): Note[] {
  const words = p.searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  return p.notes.filter((n) => {
    const text = `${n.title} ${n.snippet}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

/** Scenes, in seconds: the hook, the app demo, the features, the logo. */
export const SCENES = { hook: 4.5, demo: 12.5, features: 8, outro: 7.5 } as const;
export const SECONDS = SCENES.hook + SCENES.demo + SCENES.features + SCENES.outro;
