import type { TemplateMeta } from "@framekit/studio/templates/meta";
import Link from "next/link";
import { NewBadge } from "./NewBadge";
import { TierBadge } from "./TierBadge";

/** The release a template came in. */
export const templatePack = (meta: TemplateMeta): "core" | "pack2" =>
  "pack" in meta && meta.pack === "pack2" ? "pack2" : "core";

/**
 * `headingLevel` keeps the outline in order: h2 under a page title, h3 under a section.
 * `priority` loads the poster eagerly, for cards above the fold.
 */
export function TemplateCard({
  meta,
  headingLevel = 3,
  priority = false,
}: {
  meta: TemplateMeta;
  headingLevel?: 2 | 3;
  priority?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link
      href={`/templates/${meta.slug}`}
      data-pack={templatePack(meta)}
      className="group block overflow-hidden rounded-xl border border-slate-200 transition-shadow hover:shadow-lg"
    >
      <div className="bg-slate-950">
        {/* A still rendered from the template (apps/studio render:posters), not a live player. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is */}
        <img
          src={`/posters/${meta.slug}-landscape.jpg`}
          alt=""
          width={960}
          height={540}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="block aspect-video h-auto w-full"
        />
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-center gap-2">
          <Heading className="m-0 text-base font-semibold group-hover:text-indigo-600">
            {meta.title}
          </Heading>
          <TierBadge tier="pro" />
          {templatePack(meta) === "pack2" && <NewBadge />}
          <span className="text-sm text-slate-500">
            {meta.seconds[0]}–{meta.seconds[1]} s
          </span>
        </div>
        <p className="m-0 text-sm text-slate-600">{meta.description}</p>
      </div>
    </Link>
  );
}
