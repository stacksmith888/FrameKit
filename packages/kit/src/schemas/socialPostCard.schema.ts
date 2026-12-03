import { z } from "zod";
import { defineProps, zImage, zLongText } from "./shared.js";

export const socialPostCardSchema = z.object({
  author: z.string().min(1),
  handle: z.string().optional(),
  avatar: zImage().optional(),
  verified: z.boolean().default(false),
  time: z.string().optional(),
  text: zLongText(),
  image: zImage().optional(),
  replies: z.number().int().min(0).optional(),
  reposts: z.number().int().min(0).optional(),
  likes: z.number().int().min(0).optional(),
  liked: z.boolean().default(true),
  compact: z.boolean().default(true),
  ariaLabel: z.string().optional(),
});

export const socialPostCardProps = defineProps({
  component: "SocialPostCard",
  schema: socialPostCardSchema,
  defaults: {
    author: "Mira Osei",
    handle: "@mira",
    avatar: "/templates/avatar-ada.svg",
    verified: true,
    time: "2h",
    text: "We moved our weekly report to @acme and it now writes itself. Two hours back every Monday. #buildinpublic acme.dev/reports",
    replies: 48,
    reposts: 212,
    likes: 1843,
  },
  timing: { duration: 3, delay: 0.1 },
  meta: {
    author: { label: "Name", group: "Content" },
    handle: { label: "Handle", group: "Content" },
    avatar: { label: "Avatar", group: "Content", control: "image", help: "Empty: initials" },
    verified: { label: "Badge", group: "Content" },
    time: { label: "Time", group: "Content" },
    text: { label: "Post", group: "Content", control: "textarea" },
    image: { label: "Image", group: "Content", control: "image" },
    replies: { label: "Replies", group: "Data", range: [0, 100000] },
    reposts: { label: "Reposts", group: "Data", range: [0, 100000] },
    likes: { label: "Likes", group: "Data", range: [0, 1000000] },
    liked: { label: "Like pop", group: "Style" },
    compact: { label: "Short numbers", group: "Style", help: "1.8K instead of 1,843" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
