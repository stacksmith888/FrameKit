import { OG_SIZE, ogImage } from "@/lib/og";
import { catalog, catalogBySlug } from "@/lib/catalog";

export const alt = "FrameKit component";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return catalog.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const entry = catalogBySlug[(await params).slug];
  return ogImage({
    eyebrow: entry ? `${entry.category} · ${entry.tier === "free" ? "Free" : "Pro"}` : "Component",
    title: entry?.title ?? "Component",
    text: entry?.summary,
  });
}
