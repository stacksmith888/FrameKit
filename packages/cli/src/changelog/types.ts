// The parsed form of a release's notes, whatever style they were written in. Browser-safe: the
// /try page parses release notes with this module too.
import { z } from "zod";

/** Kinds of change, in the order a video shows them. */
export const CHANGE_KINDS = ["breaking", "feature", "improvement", "fix", "other"] as const;
export type ChangeKind = (typeof CHANGE_KINDS)[number];

export const changeItemSchema = z.object({
  /** Cleaned, single-line text (links, emoji shortcodes and commit hashes removed). */
  text: z.string().min(1),
  prNumber: z.number().int().positive().optional(),
  /** GitHub login, without the @. */
  author: z.string().min(1).optional(),
});
export type ChangeItem = z.infer<typeof changeItemSchema>;

export const changeSectionSchema = z.object({
  kind: z.enum(CHANGE_KINDS),
  items: z.array(changeItemSchema).min(1),
});
export type ChangeSection = z.infer<typeof changeSectionSchema>;

export const parsedChangelogSchema = z.object({
  /** Without a leading "v", e.g. "2.4.0". */
  version: z.string().min(1),
  /** ISO date, YYYY-MM-DD. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(1),
  /** At most one section per kind, in CHANGE_KINDS order. */
  sections: z.array(changeSectionSchema),
  /** GitHub logins (no bots), first-seen order. */
  contributors: z.array(z.string().min(1)),
});
export type ParsedChangelog = z.infer<typeof parsedChangelogSchema>;
