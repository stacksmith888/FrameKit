import type { TemplateMeta } from "@framekit/studio/templates/meta";
import Link from "next/link";
import { TierBadge } from "./TierBadge";
import { TemplateThumb } from "./TemplatePlayer";

export function TemplateCard({ meta }: { meta: TemplateMeta }) {
  return (
    <Link
      href={`/templates/${meta.slug}`}
      className="group block overflow-hidden rounded-xl border border-slate-200 transition-shadow hover:shadow-lg"
    >
      <div className="pointer-events-none bg-slate-950">
        <TemplateThumb id={meta.id} seconds={meta.posterSeconds} />
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-base font-semibold group-hover:text-indigo-600">{meta.title}</h3>
          <TierBadge tier="pro" />
          <span className="text-sm text-slate-500">
            {meta.seconds[0]}–{meta.seconds[1]} s
          </span>
        </div>
        <p className="m-0 text-sm text-slate-600">{meta.description}</p>
      </div>
    </Link>
  );
}
