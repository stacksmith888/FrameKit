import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { PackFilter } from "@/components/PackFilter";
import { TemplateCard, templatePack } from "@/components/TemplateCard";
import { TEMPLATES_ZIP } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Video templates for Remotion: launch, stats recap, changelog, audiogram and more",
  description: `${TEMPLATE_META.length} SaaS video templates built from FrameKit components. One typed props object, vertical, square and landscape MP4s rendered with Remotion.`,
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <main className="fk-pack-filter mx-auto max-w-6xl space-y-10 px-6 py-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Video templates</h1>
        <p className="m-0 text-lg text-slate-600">
          Ready-made SaaS videos built only from FrameKit components. Each takes one typed props
          object and renders 1080×1920, 1080×1080 and 1920×1080 at 30 fps. Free, with their source.
        </p>
        <p className="m-0 flex flex-wrap gap-x-6 gap-y-2">
          <a href={TEMPLATES_ZIP} className="font-semibold text-indigo-600" download>
            Download the templates (zip)
          </a>
          <Link href="/automation" className="font-semibold text-indigo-600">
            Render them from CI →
          </Link>
        </p>
        <PackFilter
          counts={{
            all: TEMPLATE_META.length,
            core: TEMPLATE_META.filter((m) => templatePack(m) === "core").length,
            pack2: TEMPLATE_META.filter((m) => templatePack(m) === "pack2").length,
          }}
        />
      </header>
      <div className="grid gap-6 sm:grid-cols-2">
        {TEMPLATE_META.map((m, i) => (
          <TemplateCard key={m.slug} meta={m} headingLevel={2} priority={i < 2} />
        ))}
      </div>
    </main>
  );
}
