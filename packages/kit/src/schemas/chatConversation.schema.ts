import { z } from "zod";
import { defineProps } from "./shared.js";

export const chatConversationSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1) }))
    .min(1)
    .max(20),
  title: z.string().default("Assistant"),
  subtitle: z.string().optional(),
  streaming: z.boolean().default(true),
  showHeader: z.boolean().default(true),
  height: z.string().default("18em"),
  ariaLabel: z.string().optional(),
});

export const chatConversationProps = defineProps({
  component: "ChatConversation",
  schema: chatConversationSchema,
  defaults: {
    title: "Acme Assistant",
    subtitle: "Answers from your workspace",
    messages: [
      { role: "user", text: "Which plans grew fastest last quarter?" },
      {
        role: "assistant",
        text: "Team grew fastest: +38% in seats, mostly from accounts that started on Pro in January.",
      },
      { role: "user", text: "Draft a note for the sales team." },
      {
        role: "assistant",
        text: "Done. I shared “Q3 Team growth” in #sales with the chart and three accounts to call first.",
      },
    ],
  },
  timing: { duration: 7, delay: 0.1 },
  meta: {
    messages: { label: "Messages", group: "Content" },
    "messages[].role": { label: "From" },
    "messages[].text": { label: "Text", control: "textarea" },
    title: { label: "Title", group: "Content" },
    subtitle: { label: "Subtitle", group: "Content" },
    streaming: { label: "Stream replies", group: "Timing" },
    showHeader: { label: "Header", group: "Style" },
    height: { label: "Message area height", group: "Style" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: the conversation" },
  },
});
