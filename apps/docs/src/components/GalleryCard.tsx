import Link from "next/link";
import type { CatalogEntry } from "@/lib/catalog";
import { NewBadge } from "./NewBadge";
import { TierBadge } from "./TierBadge";

/**
 * A gallery card showing a still of the component's demo (its last frame, rendered by Remotion:
 * apps/studio render:posters). The live demo is one click away on the component page. Stills
 * keep gallery pages light: a live demo per card meant a large DOM to lay out and hydrate.
 */
export function GalleryCard({
  entry,
  priority = false,
  headingLevel = 3,
}: {
  entry: CatalogEntry;
  /** Keeps the outline in order: h3 under a section, h4 under a subsection. */
  headingLevel?: 3 | 4;
  /** Load the still eagerly, for cards above the fold. */
  priority?: boolean;
}) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <Link
      href={`/components/${entry.slug}`}
      data-pack={entry.pack}
      className="group block overflow-hidden rounded-xl border border-slate-200 transition-shadow hover:shadow-lg"
    >
      <div className="bg-slate-950">
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is */}
        <img
          src={`/posters/components/${entry.slug}.jpg`}
          alt=""
          width={640}
          height={360}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="block aspect-video h-auto w-full"
        />
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center gap-2">
          <Heading className="m-0 text-base font-semibold group-hover:text-indigo-600">
            {entry.title}
          </Heading>
          <TierBadge tier={entry.tier} />
          {entry.pack === "pack2" && <NewBadge />}
        </div>
        <p className="m-0 text-sm text-slate-600">{entry.summary}</p>
      </div>
    </Link>
  );
}
