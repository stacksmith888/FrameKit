import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "FrameKit video template";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TEMPLATE_META.map((m) => ({ slug: m.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const meta = TEMPLATE_META.find((m) => m.slug === slug);
  return ogImage({
    eyebrow: "Video template · Free",
    title: `${meta?.title ?? "Template"} video template`,
    text: meta?.description,
  });
}
