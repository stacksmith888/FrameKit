import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeTabs } from "@/components/CodeTabs";
import { ExampleBadges } from "@/components/ExampleCard";
import { ExamplePreview } from "@/components/ExamplePreview";
import { IntentLink } from "@/components/IntentLink";
import {
  categoryOf,
  componentEntry,
  EXAMPLE_SIZES,
  EXAMPLES,
  exampleSources,
  posterSrc,
} from "@/lib/examples";

type Params = { params: Promise<{ id: string }> };

const byId = (id: string) => EXAMPLES.find((e) => e.id === id);

export const dynamicParams = false;

export function generateStaticParams() {
  return EXAMPLES.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const e = byId((await params).id);
  if (!e) return {};
  return {
    title: { absolute: `${e.seoTitle} | FrameKit` },
    description: `${e.description} Full source (React, Remotion, Zod props) to copy, remix and render.`,
    alternates: { canonical: `/examples/${e.id}` },
  };
}

export default async function ExamplePage({ params }: Params) {
  const e = byId((await params).id);
  if (!e) notFound();
  const category = categoryOf(e);
  const sources = exampleSources(e);
  const folder = `apps/studio/src/examples/${e.category}/${e.id}`;
  const compositions = e.sizes.map((s) => `${e.id}-${s}`);

  return (
    <main className="mx-auto max-w-6xl space-y-12 px-6 py-12">
      <header className="flex max-w-3xl flex-col gap-3">
        <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/examples" className="hover:text-slate-900">
            Examples
          </Link>{" "}
          / {category.short}
        </nav>
        <h1 className="m-0 text-4xl font-bold tracking-tight">{e.title}</h1>
        <p className="m-0 text-lg text-slate-600">{e.description}</p>
        <div className="flex flex-wrap items-center gap-4">
          <ExampleBadges example={e} />
          {e.remix && (
            <IntentLink
              href={`/playground?item=${encodeURIComponent(e.remix.item)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {e.remix.label} in the playground <span aria-hidden="true">→</span>
            </IntentLink>
          )}
        </div>
      </header>

      <ExamplePreview
        id={e.id}
        title={e.title}
        sizes={e.sizes.map((s) => ({
          name: s,
          ratio: EXAMPLE_SIZES[s].ratio,
          width: EXAMPLE_SIZES[s].width,
          height: EXAMPLE_SIZES[s].height,
          poster: posterSrc(e.id, s),
        }))}
      />

      <div className="fk-below-fold grid gap-10 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="m-0 text-2xl font-semibold">Components used</h2>
          <ul className="m-0 flex flex-wrap gap-2 p-0">
            {e.components.map((name) => {
              const entry = componentEntry(name);
              return (
                <li key={name} className="list-none">
                  {entry ? (
                    <Link
                      href={`/components/${entry.slug}`}
                      className="inline-block rounded-full border border-slate-300 px-3 py-1 font-mono text-sm text-indigo-700 hover:bg-slate-50"
                    >
                      {name}
                    </Link>
                  ) : (
                    <span className="inline-block rounded-full border border-slate-200 px-3 py-1 font-mono text-sm">
                      {name}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="m-0 text-sm text-slate-600">
            Imported from <code>@framekit/kit/remotion</code>, exactly as in your own project. The
            data is in <code>props.json</code>, checked by the Zod schema in <code>schema.ts</code>.
          </p>
          {e.templates && e.templates.length > 0 && (
            <p className="m-0 text-sm text-slate-600">
              A ready-made template does the same with props only:{" "}
              {e.templates.map((t, i) => (
                <span key={t}>
                  {i > 0 && ", "}
                  <Link href={`/templates/${t}`} className="font-semibold text-indigo-600">
                    {t}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
          {e.missingAudio && (
            <p className="m-0 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Silent on purpose: no suitable public-domain audio ships with it. To add sound:{" "}
              {e.missingAudio}
            </p>
          )}
        </section>
        <section className="space-y-3">
          <h2 className="m-0 text-2xl font-semibold">Sizes</h2>
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 font-medium">Composition</th>
                <th className="py-1 font-medium">Size</th>
                <th className="py-1 font-medium">For</th>
              </tr>
            </thead>
            <tbody>
              {e.sizes.map((s) => (
                <tr key={s} className="border-t border-slate-200">
                  <td className="py-1.5 font-mono">{`${e.id}-${s}`}</td>
                  <td className="py-1.5">{`${EXAMPLE_SIZES[s].width}×${EXAMPLE_SIZES[s].height}, 30 fps`}</td>
                  <td className="py-1.5 text-slate-600">{EXAMPLE_SIZES[s].use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="fk-below-fold space-y-4" aria-labelledby="source">
        <h2 id="source" className="m-0 text-2xl font-semibold">
          Source
        </h2>
        <p className="m-0 text-slate-600">
          The whole example, from <code>{folder}</code> in the FrameKit repository.
        </p>
        <CodeTabs
          label="Source files"
          tabs={sources.map((f) => f.name)}
          panels={sources.map((f) => (
            <CodeBlock key={f.name} code={f.code} lang={f.lang} title={f.name} />
          ))}
        />
      </section>

      <section className="fk-below-fold space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Render</h2>
        <p className="m-0 text-slate-600">From the FrameKit repository:</p>
        <CodeBlock
          lang="bash"
          code={[
            `pnpm examples:render ${e.id}${e.sizes.length > 1 ? " --all-sizes" : ""}`,
            `pnpm examples:render ${e.id} --props=./my-props.json   # your own data`,
          ].join("\n")}
        />
        <p className="m-0 text-slate-600">
          In your own Remotion project, after copying the folder and registering it (below):
        </p>
        <CodeBlock
          lang="bash"
          code={compositions
            .map((c) => `npx remotion render ${c} out/${c}.mp4 --props=./props.json`)
            .join("\n")}
        />
        <p className="m-0 text-sm text-slate-500">
          Rendering needs your own{" "}
          <a href="https://remotion.dev/pricing" className="underline">
            Remotion license
          </a>{" "}
          (free for individuals and companies of up to 3 people).
        </p>
      </section>

      <section className="fk-below-fold space-y-4">
        <h2 className="m-0 text-2xl font-semibold">Open in Studio</h2>
        <ol className="m-0 space-y-2 pl-5 text-slate-700">
          <li>
            In the FrameKit repository, run <code>pnpm dev:studio</code>.
          </li>
          <li>
            Open{" "}
            <strong>
              Examples / {e.category} / {compositions[0]}
            </strong>{" "}
            in the sidebar. Edit the props on the right: they are checked against{" "}
            <code>schema.ts</code> as you type.
          </li>
          <li>
            To use it in your own Remotion project, copy the folder, install{" "}
            <code>@framekit/kit</code>, and register a <code>&lt;Composition&gt;</code> with the
            component, <code>schema</code>, <code>calculateMetadata</code> and{" "}
            <code>props.json</code> as default props (the README in the folder has the snippet). The{" "}
            <code>example</code> export at the end of <code>index.tsx</code> is only for this
            gallery.
          </li>
        </ol>
      </section>
    </main>
  );
}
