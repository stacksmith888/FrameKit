import { z } from "zod";
import { defineProps, numberFormatShape, zColorValue, zEasing } from "./shared.js";

export const leaderboardSchema = z.object({
  entries: z
    .array(
      z.object({
        name: z.string().min(1),
        value: z.number(),
        detail: z.string().optional(),
        previousRank: z.number().int().min(1).optional(),
      }),
    )
    .min(1)
    .max(20),
  limit: z.number().int().min(1).max(20).optional(),
  ascending: z.boolean().default(false),
  highlight: z.string().optional(),
  showBars: z.boolean().default(true),
  color: zColorValue().default("primary"),
  ...numberFormatShape,
  easing: zEasing().default("easeOutCubic"),
  ariaLabel: z.string().optional(),
});

export const leaderboardProps = defineProps({
  component: "Leaderboard",
  schema: leaderboardSchema,
  defaults: {
    entries: [
      { name: "Ada Park", detail: "Berlin", value: 1284, previousRank: 2 },
      { name: "Leo Brandt", detail: "Lisbon", value: 1190, previousRank: 1 },
      { name: "Mira Osei", detail: "Accra", value: 1045, previousRank: 5 },
      { name: "Sam Ito", detail: "Osaka", value: 980, previousRank: 3 },
      { name: "Noor Haddad", detail: "Amman", value: 902, previousRank: 4 },
    ],
    highlight: "Mira Osei",
    suffix: " pts",
  },
  timing: { duration: 2, delay: 0.1 },
  meta: {
    entries: { label: "Entries", group: "Data" },
    "entries[].name": { label: "Name" },
    "entries[].value": { label: "Value", range: [0, 2000] },
    "entries[].detail": { label: "Detail" },
    "entries[].previousRank": { label: "Previous rank", range: [1, 20] },
    limit: { label: "Rows shown", group: "Data", help: "Empty: all" },
    ascending: { label: "Lowest wins", group: "Data" },
    highlight: { label: "Highlight", group: "Content", help: "An entry's name" },
    showBars: { label: "Bars", group: "Style" },
    color: { label: "Color", group: "Style" },
    decimals: { label: "Decimals", group: "Data" },
    prefix: { label: "Prefix", group: "Content" },
    suffix: { label: "Suffix", group: "Content" },
    locale: { label: "Locale", group: "Style" },
    easing: { label: "Easing", group: "Timing" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
