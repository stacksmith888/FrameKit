import { FORMAT_SIZES, TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { ThemePresetName } from "@framekit/kit/web";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/CodeBlock";
import { OpenInPlayground } from "@/components/OpenInPlayground";
import { TemplatePreview } from "@/components/TemplatePreview";
import { TierBadge } from "@/components/TierBadge";
import { examplesForTemplate } from "@/lib/examples";
import { TEMPLATES_ZIP } from "@/lib/plans";
import { schemaRows } from "@/lib/schemaDoc";

type Params = { params: Promise<{ slug: string }> };

const bySlug = (slug: string) => TEMPLATE_META.find((m) => m.slug === slug);

export function generateStaticParams() {
  return TEMPLATE_META.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const meta = bySlug((await params).slug);
  if (!meta) return {};
  return {
    title: { absolute: meta.seoTitle },
    description: meta.description,
    alternates: { canonical: `/templates/${meta.slug}` },
  };
}

export default async function TemplatePage({ params }: Params) {
  const meta = bySlug((await params).slug);
  if (!meta) notFound();
  const rows = schemaRows(meta.schema);

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-6 py-12">
      <header className="max-w-3xl space-y-3">
        <nav className="text-sm text-slate-500">
          <Link href="/templates" className="hover:text-slate-900">
            Templates
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="m-0 text-4xl font-bold tracking-tight">{meta.title}</h1>
          <TierBadge tier="pro" />
          <div className="ml-auto">
            <OpenInPlayground id={meta.slug} />
          </div>
        </div>
        <p className="m-0 text-lg text-slate-600">{meta.description}</p>
        {meta.slug === "changelog" && (
          <p className="m-0 rounded-lg bg-indigo-50 px-4 py-3 text-indigo-950">
            Made from your release notes, on every release, by the FrameKit GitHub Action.{" "}
            <Link href="/try" className="font-semibold text-indigo-700">
              Try it with your repository →
            </Link>
          </p>
        )}
      </header>

      <TemplatePreview
        id={meta.id}
        slug={meta.slug}
        title={meta.title}
        defaultTheme={(meta.sample as { theme: ThemePresetName }).theme}
        posterSeconds={meta.posterSeconds}
        seconds={meta.seconds}
      />

      <div className="fk-below-fold grid gap-10 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="m-0 text-2xl font-semibold">Scenes</h2>
          <ol className="m-0 space-y-1 pl-5 text-slate-700">
            {meta.outline.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="m-0 text-sm text-slate-500">
            Intended length {meta.seconds[0]}–{meta.seconds[1]} seconds; it follows your props.
          </p>
          {"note" in meta && meta.note && (
            <p className="m-0 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {meta.note}
            </p>
          )}
        </section>
        <section className="space-y-3">
          <h2 className="m-0 text-2xl font-semibold">Formats</h2>
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 font-medium">Composition</th>
                <th className="py-1 font-medium">Size</th>
                <th className="py-1 font-medium">For</th>
              </tr>
            </thead>
            <tbody>
              {FORMAT_SIZES.map((f) => (
                <tr key={f.name} className="border-t border-slate-200">
                  <td className="py-1.5 font-mono">{`${meta.id}-${f.name}`}</td>
                  <td className="py-1.5">{`${f.width}×${f.height}, 30 fps`}</td>
                  <td className="py-1.5 text-slate-600">{f.use}</td>
                </tr>
              ))}
              {"stills" in meta && meta.stills && (
                <tr className="border-t border-slate-200">
                  <td className="py-1.5 font-mono">{`${meta.id}-Stills`}</td>
                  <td className="py-1.5">{`${meta.stills.width}×${meta.stills.height}, ${meta.stills.count} PNGs`}</td>
                  <td className="py-1.5 text-slate-600">{meta.stills.use}</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>

      <section className="fk-below-fold space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Render</h2>
        <p className="m-0 text-slate-600">
          <a href={TEMPLATES_ZIP} className="font-semibold text-indigo-600" download>
            Download the templates
          </a>{" "}
          (free, with the kit&apos;s source) and add them to a Remotion project as the README inside
          shows. Then render each size with the Remotion CLI:
        </p>
        <CodeBlock
          lang="bash"
          code={[
            ...FORMAT_SIZES.map(
              (f) =>
                `npx remotion render ${meta.id}-${f.name} out/${meta.script}-${f.name}.mp4 --props=./my-props.json`,
            ),
            "npx remotion studio   # edit props live in Remotion Studio",
          ].join("\n")}
        />
        {(meta.slug === "changelog" || meta.slug === "stats-recap") && (
          <p className="m-0 text-slate-600">
            Or let the FrameKit CLI fill in the props for you, from{" "}
            {meta.slug === "changelog" ? "a GitHub release" : "a month of your numbers"}, on your
            machine or in CI:{" "}
            <code>
              {meta.slug === "changelog"
                ? "npx @framekit/cli render changelog --release v2.4.0"
                : "npx @framekit/cli render stats"}
            </code>{" "}
            (
            <Link href="/automation" className="text-indigo-600 underline">
              how it works
            </Link>
            ).
          </p>
        )}
      </section>

      <section className="fk-below-fold space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Props</h2>
        <p className="m-0 text-slate-600">
          One object, validated with Zod before rendering. Images take a URL, an absolute path, or a
          path inside the studio&apos;s <code>public/</code> folder.
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm" data-testid="schema-table">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Prop</th>
                <th className="px-4 py-2 font-medium">Type</th>
                <th className="px-4 py-2 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.path} className="border-t border-slate-200 align-top">
                  <td className="px-4 py-2 font-mono whitespace-nowrap">
                    {r.path}
                    {!r.required && <span className="text-slate-400">?</span>}
                  </td>
                  <td className="px-4 py-2 font-mono text-indigo-700">{r.type}</td>
                  <td className="px-4 py-2 text-slate-600">
                    {[r.description, ...r.notes].filter(Boolean).join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock lang="json" title="Sample props" code={JSON.stringify(meta.sample, null, 2)} />
      </section>

      {examplesForTemplate(meta.slug).length > 0 && (
        <section className="fk-below-fold flex flex-col gap-3" aria-labelledby="used-in-examples">
          <h2 id="used-in-examples" className="m-0 text-2xl font-semibold">
            Used in examples
          </h2>
          <ul className="m-0 flex flex-col gap-1 pl-5">
            {examplesForTemplate(meta.slug).map((ex) => (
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
    </main>
  );
}
