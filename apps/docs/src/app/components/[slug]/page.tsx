import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CodeBlock } from "@/components/CodeBlock";
import { ComponentDemo } from "@/components/ComponentDemo";
import { DemoStill } from "@/components/DemoStill";
import { LockedCode } from "@/components/LockedCode";
import { PropsTable } from "@/components/PropsTable";
import { OpenInPlayground } from "@/components/OpenInPlayground";
import { TierBadge } from "@/components/TierBadge";
import { catalog, catalogBySlug, snippet } from "@/lib/catalog";
import { examplesUsing } from "@/lib/examples";
import { SITE_URL } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return catalog.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const entry = catalogBySlug[(await params).slug];
  if (!entry) return {};
  return {
    title: { absolute: entry.seoTitle },
    description: entry.seoDescription,
    alternates: { canonical: `/components/${entry.slug}` },
  };
}

export default async function ComponentPage({ params }: Params) {
  const entry = catalogBySlug[(await params).slug];
  if (!entry) notFound();
  const free = entry.tier === "free";

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-6 py-12">
      <header className="max-w-3xl space-y-3">
        <nav className="text-sm text-slate-500">
          <Link href="/components" className="hover:text-slate-900">
            Components
          </Link>{" "}
          / {entry.category}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="m-0 text-4xl font-bold tracking-tight">{entry.title}</h1>
          <TierBadge tier={entry.tier} />
          <div className="ml-auto">
            <OpenInPlayground id={entry.slug} />
          </div>
        </div>
        <p className="m-0 text-lg text-slate-600">{entry.summary}</p>
      </header>

      {/* Suspense boundaries (no fallback is ever shown: everything is server-rendered) let React
          hydrate the demo and the rest of the page as separate, shorter tasks instead of one
          long one, so the page stays responsive on slow phones. */}
      <Suspense>
        <ComponentDemo
          slug={entry.slug}
          title={entry.title}
          still={<DemoStill slug={entry.slug} />}
        />
      </Suspense>

      <Suspense>
        <section className="space-y-4">
          <h2 className="m-0 text-2xl font-semibold">Installation</h2>
          {free ? (
            <>
              <CodeBlock
                lang="bash"
                title="shadcn registry: copy the source into your project"
                code={`npx shadcn add ${SITE_URL}/r/${entry.slug}.json`}
              />
              <p className="m-0 text-slate-600 [overflow-wrap:anywhere]">
                The files land in <code>components/framekit/</code> (run{" "}
                <code>npx shadcn init</code> first if the project has no{" "}
                <code>components.json</code>). Import from{" "}
                <code>{`@/components/framekit/web/${entry.name}`}</code> or{" "}
                <code>{`@/components/framekit/remotion/${entry.name}`}</code>, add{" "}
                <code>@import &quot;../components/framekit/framekit.css&quot;;</code> after Tailwind
                in your global CSS, and wrap content in <code>ThemeProvider</code>.
              </p>
            </>
          ) : (
            <p className="m-0 text-slate-600">
              Included in FrameKit Pro. Buyers install it from the private registry or repository (
              <Link href="/pricing" className="text-indigo-600 underline">
                see pricing
              </Link>
              ).
            </p>
          )}
          <p className="m-0 text-sm text-slate-500">
            Video rendering needs <code>remotion</code> (optional peer dependency) and your own{" "}
            <a href="https://remotion.dev/pricing" className="underline">
              Remotion license
            </a>
            .
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="m-0 text-2xl font-semibold">Usage</h2>
          {free ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
              <CodeBlock title="Web (Next.js / React)" code={snippet(entry, "web")} />
              <CodeBlock title="Video (Remotion)" code={snippet(entry, "remotion")} />
            </div>
          ) : (
            <LockedCode name={entry.title} />
          )}
        </section>

        <section className="space-y-4">
          <h2 className="m-0 text-2xl font-semibold">Props</h2>
          <PropsTable component={entry.name} />
        </section>

        {examplesUsing(entry).length > 0 && (
          <section className="space-y-3" aria-labelledby="used-in-examples">
            <h2 id="used-in-examples" className="m-0 text-2xl font-semibold">
              Used in examples
            </h2>
            <ul className="m-0 space-y-1 pl-5">
              {examplesUsing(entry).map((ex) => (
                <li key={ex.id}>
                  <Link href={`/examples/${ex.id}`} className="font-semibold text-indigo-600">
                    {ex.title}
                  </Link>
                  <span className="text-slate-600">: {ex.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Suspense>
    </main>
  );
}
