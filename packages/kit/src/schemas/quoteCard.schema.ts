import { z } from "zod";
import { defineProps, zImage, zLongText } from "./shared.js";

// `renderQuote` (a function) is not part of the schema.
export const quoteCardSchema = z.object({
  quote: zLongText(),
  name: z.string(),
  role: z.string().optional(),
  avatar: zImage().optional(),
});

export const quoteCardProps = defineProps({
  component: "QuoteCard",
  schema: quoteCardSchema,
  defaults: {
    quote:
      "We replaced three tools with one component library. Our launch video took an afternoon.",
    name: "Ada Park",
    role: "CTO, Northwind",
    avatar: "/templates/avatar-ada.svg",
  },
  timing: { duration: 3, delay: 0.1 },
  meta: {
    quote: { label: "Quote", group: "Content", control: "textarea" },
    name: { label: "Name", group: "Content" },
    role: { label: "Role", group: "Content" },
    avatar: { label: "Avatar", group: "Content", control: "image", help: "Empty: initials" },
  },
});
