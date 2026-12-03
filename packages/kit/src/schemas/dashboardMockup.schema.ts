import { z } from "zod";
import { defineProps } from "./shared.js";

// `panels` are any React content (e.g. kit charts); the schema holds texts the "card" slot draws.
export const dashboardMockupSchema = z.object({
  title: z.string().min(1),
  nav: z.array(z.string().min(1)).max(10).optional(),
  activeNav: z.number().int().min(0).max(9).default(0),
  metrics: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        change: z.number().optional(),
      }),
    )
    .max(5)
    .optional(),
  panels: z.array(z.string()).max(6).optional(),
  panelTitles: z.array(z.string()).max(6).optional(),
  columns: z.number().int().min(1).max(4).default(2),
  aspectRatio: z.string().default("16 / 10"),
  ariaLabel: z.string().optional(),
});

export const dashboardMockupProps = defineProps({
  component: "DashboardMockup",
  schema: dashboardMockupSchema,
  defaults: {
    title: "Acme",
    nav: ["Overview", "Revenue", "Customers", "Reports", "Settings"],
    metrics: [
      { label: "MRR", value: "$128.4k", change: 4.7 },
      { label: "Active teams", value: "8,930", change: 3.1 },
      { label: "Churn", value: "1.8%", change: -0.4 },
    ],
    panelTitles: ["Revenue", "Plans"],
    panels: ["Your chart here", "Any React content"],
  },
  timing: { duration: 2.4, delay: 0.1 },
  meta: {
    title: { label: "Title", group: "Content" },
    nav: { label: "Sidebar items", group: "Content", help: "Empty: no sidebar" },
    activeNav: { label: "Active item", group: "Content" },
    metrics: { label: "Metric tiles", group: "Data" },
    "metrics[].label": { label: "Label" },
    "metrics[].value": { label: "Value" },
    "metrics[].change": { label: "Change (%)", range: [-100, 100], step: 0.1 },
    panels: { label: "Panels", group: "Content", slot: "card", help: "In code: any React content" },
    panelTitles: { label: "Panel titles", group: "Content" },
    columns: { label: "Columns", group: "Style" },
    aspectRatio: { label: "Aspect ratio", group: "Style", help: 'CSS value, e.g. "16 / 10"' },
    ariaLabel: { label: "Accessible label", group: "Content", help: "Empty: generated" },
  },
});
