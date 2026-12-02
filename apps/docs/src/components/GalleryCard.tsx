"use client";

import Link from "next/link";
import type { CatalogEntry } from "@/lib/catalog";
import { TierBadge } from "./TierBadge";
import { WebDemo } from "./WebDemo";

/** A gallery card with the component's demo running live. */
export function GalleryCard({ entry }: { entry: CatalogEntry }) {
  return (
    <Link
      href={`/components/${entry.slug}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 transition-shadow hover:shadow-lg"
    >
      <div className="pointer-events-none">
        <WebDemo slug={entry.slug} theme="dark" />
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-base font-semibold group-hover:text-indigo-600">{entry.title}</h3>
          <TierBadge tier={entry.tier} />
        </div>
        <p className="m-0 text-sm text-slate-600">{entry.summary}</p>
      </div>
    </Link>
  );
}
