import type { Metadata } from "next";
import Link from "next/link";
import { GalleryCard } from "@/components/GalleryCard";
import { PackFilter } from "@/components/PackFilter";
import { CATEGORIES, catalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Components: animated charts, text, mockups and transitions for React and Remotion",
  description:
    "Every FrameKit component: animated bar charts, counters, KPI cards, text effects, browser and phone mockups, transitions and logo reveals that run live in React and render to MP4 with Remotion.",
};

export default function ComponentsPage() {
  return (
    <main className="fk-pack-filter mx-auto max-w-6xl space-y-12 px-6 py-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Components</h1>
        <p className="m-0 text-lg text-slate-600">
          Each component runs live in your React app and renders frame by frame in Remotion, from
          the same props and theme. New in Pack 2: captions, kinetic type, chat and terminal
          mockups, camera moves and more. <Link href="/whats-new">What&apos;s new →</Link>
        </p>
        <PackFilter
          counts={{
            all: catalog.length,
            core: catalog.filter((c) => c.pack === "core").length,
            pack2: catalog.filter((c) => c.pack === "pack2").length,
          }}
        />
      </header>
      {CATEGORIES.map((category, i) => (
        <section key={category} data-pack-group className="space-y-4">
          <h2 className="m-0 text-xl font-semibold">{category}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {catalog
              .filter((c) => c.category === category)
              .map((entry, j) => (
                // The first row is above the fold on most screens.
                <GalleryCard key={entry.slug} entry={entry} priority={i === 0 && j < 3} />
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}
