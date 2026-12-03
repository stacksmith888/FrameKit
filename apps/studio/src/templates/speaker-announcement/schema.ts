import { z } from "zod";
import { accentSchema, imageSchema, themeSchema } from "../shared/schema";

export const speakerAnnouncementSchema = z.object({
  theme: themeSchema,
  accent: accentSchema.optional(),
  event: z.object({
    name: z.string().min(1).describe("Event, meetup, webinar or podcast"),
    logo: imageSchema.optional(),
    date: z.string().min(1).describe('As it should read, e.g. "Thursday, March 12"'),
    time: z.string().optional().describe('e.g. "18:00 CET"'),
    place: z.string().optional().describe('e.g. "Online" or "Berlin, Factory Görlitzer Park"'),
    url: z.string().min(1).describe("Where to sign up"),
  }),
  headline: z.string().optional().describe('Default: "Our next speaker"'),
  speaker: z.object({
    name: z.string().min(1),
    role: z.string().min(1).describe('e.g. "Staff Engineer, Acme"'),
    photo: imageSchema.optional().describe("Square photo. Empty: initials"),
    talk: z.string().min(1).describe("Talk or episode title"),
  }),
  topics: z
    .array(z.string().min(1))
    .max(10)
    .optional()
    .describe("Shown in a scrolling ticker under the speaker"),
  cta: z.string().optional().describe('Default: "Save your seat"'),
});

export type SpeakerAnnouncementProps = z.infer<typeof speakerAnnouncementSchema>;

export const speakerAnnouncementSample: SpeakerAnnouncementProps = {
  theme: "midnight",
  event: {
    name: "Frontend Night #18",
    logo: "templates/logo.svg",
    date: "Thursday, March 12",
    time: "18:30 CET",
    place: "Online and in Berlin",
    url: "frontendnight.dev/18",
  },
  speaker: {
    name: "Ada Park",
    role: "Staff Engineer, Acme Analytics",
    photo: "templates/avatar-ada.svg",
    talk: "Rendering 10,000 charts without dropping a frame",
  },
  topics: ["Canvas vs SVG", "Web Workers", "Incremental layout", "Profiling in production"],
};
