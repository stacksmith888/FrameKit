import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { MetadataRoute } from "next";
import { catalog } from "@/lib/catalog";
import { EXAMPLES } from "@/lib/examples";
import { isPaidPath, PAID_PLANS } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority,
  });
  return [
    page("/", 1),
    page("/components", 0.9),
    page("/templates", 0.9),
    page("/examples", 0.9),
    page("/whats-new", 0.8),
    page("/pricing", 0.8),
    page("/try", 0.8),
    page("/automation", 0.7),
    page("/license", 0.4),
    page("/install-pro", 0.5),
    page("/terms", 0.2),
    page("/privacy", 0.2),
    page("/refunds", 0.2),
    ...catalog.map((c) => page(`/components/${c.slug}`, 0.7)),
    ...TEMPLATE_META.map((m) => page(`/templates/${m.slug}`, 0.7)),
    ...EXAMPLES.map((e) => page(`/examples/${e.id}`, 0.7)),
  ].filter((p) => PAID_PLANS || !isPaidPath(new URL(p.url).pathname));
}
