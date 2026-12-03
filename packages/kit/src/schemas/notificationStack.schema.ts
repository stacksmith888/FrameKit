import { z } from "zod";
import { defineProps } from "./shared.js";

export const notificationStackSchema = z.object({
  notifications: z
    .array(
      z.object({
        title: z.string().min(1),
        body: z.string().optional(),
        app: z.string().optional(),
        time: z.string().optional(),
        icon: z.string().max(4).optional(),
      }),
    )
    .min(1)
    .max(12),
  visible: z.number().int().min(1).max(6).default(3),
  from: z.enum(["top", "bottom"]).default("top"),
  ariaLabel: z.string().optional(),
});

export const notificationStackProps = defineProps({
  component: "NotificationStack",
  schema: notificationStackSchema,
  defaults: {
    notifications: [
      {
        app: "Billing",
        title: "New subscription",
        body: "Northwind upgraded to Team",
        time: "now",
        icon: "$",
      },
      {
        app: "Deploys",
        title: "Production is live",
        body: "v4.2 shipped in 3m 12s",
        time: "now",
        icon: "▲",
      },
      {
        app: "Support",
        title: "Ticket resolved",
        body: "“Export to CSV” answered in 4 min",
        time: "now",
        icon: "✓",
      },
      {
        app: "Growth",
        title: "Signups +32% today",
        body: "Best day this quarter",
        time: "now",
        icon: "↗",
      },
    ],
  },
  timing: { duration: 4, delay: 0.1 },
  meta: {
    notifications: { label: "Notifications", group: "Content" },
    "notifications[].title": { label: "Title" },
    "notifications[].body": { label: "Body" },
    "notifications[].app": { label: "Source" },
    "notifications[].time": { label: "Time" },
    "notifications[].icon": { label: "Icon", help: "An emoji or 1–2 letters" },
    visible: { label: "Cards shown", group: "Style" },
    from: { label: "Arrive at", group: "Style" },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
