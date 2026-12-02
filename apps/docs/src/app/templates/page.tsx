import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { Metadata } from "next";
import { TemplateCard } from "@/components/TemplateCard";

export const metadata: Metadata = {
  title: "Video templates for Remotion: launch, stats recap, changelog, testimonials",
  description:
    "Four SaaS video templates built from FrameKit components. One typed props object, vertical, square and landscape MP4s rendered with Remotion.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-6 py-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Video templates</h1>
        <p className="m-0 text-lg text-slate-600">
          Ready-made SaaS videos built only from FrameKit components. Each takes one typed props
          object and renders 1080×1920, 1080×1080 and 1920×1080 at 30 fps. Included in Pro and Team.
        </p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2">
        {TEMPLATE_META.map((m, i) => (
          <TemplateCard key={m.slug} meta={m} headingLevel={2} priority={i < 2} />
        ))}
      </div>
    </main>
  );
}
