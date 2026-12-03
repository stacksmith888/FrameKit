import type { Metadata } from "next";
import { ExampleCard } from "@/components/ExampleCard";
import { EXAMPLE_CATEGORIES, EXAMPLES } from "@/lib/examples";

export const metadata: Metadata = {
  title: {
    absolute:
      "Remotion examples: kinetic typography, data visualization, captions and batch rendering | FrameKit",
  },
  description: `${EXAMPLES.length} finished Remotion videos with their full source: motion graphics, animated charts, product demos, captioned shorts and personalized videos. Copy, remix and render them.`,
  alternates: { canonical: "/examples" },
};

const OPTIONS = [{ id: "all", short: "All" }, ...EXAMPLE_CATEGORIES] as const;

// The category filter is plain radio buttons: CSS hides the other categories, no script needed.
const FILTER_CSS = EXAMPLE_CATEGORIES.map(
  (c) =>
    `.fk-ex-filter:has(#ex-${c.id}:checked) [data-ex-group]:not([data-ex-group="${c.id}"]){display:none}`,
).join("\n");

export default function ExamplesPage() {
  const count = (id: string) =>
    id === "all" ? EXAMPLES.length : EXAMPLES.filter((e) => e.category === id).length;
  let index = 0;
  return (
    <main className="fk-ex-filter mx-auto max-w-6xl space-y-12 px-6 py-12">
      <style>{FILTER_CSS}</style>
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Examples</h1>
        <p className="m-0 text-lg text-slate-600">
          Finished videos made with FrameKit and Remotion, each with its full source: a typed props
          file, a Zod schema and the composition. Copy one, change the props, render it. All brands,
          people and numbers in them are made up.
        </p>
        <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
          <legend className="sr-only">Category</legend>
          {OPTIONS.filter((o) => count(o.id) > 0).map((o) => (
            <label
              key={o.id}
              className="cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 select-none hover:bg-slate-50 has-checked:border-indigo-600 has-checked:bg-indigo-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo-600"
            >
              <input
                type="radio"
                name="example-category"
                id={`ex-${o.id}`}
                value={o.id}
                defaultChecked={o.id === "all"}
                className="sr-only"
              />
              {o.short} <span>({count(o.id)})</span>
            </label>
          ))}
        </fieldset>
      </header>
      {EXAMPLE_CATEGORIES.map((c) => {
        const items = EXAMPLES.filter((e) => e.category === c.id);
        if (items.length === 0) return null;
        return (
          <section
            key={c.id}
            data-ex-group={c.id}
            aria-labelledby={`cat-${c.id}`}
            className={`space-y-5 ${index > 0 ? "fk-below-fold" : ""}`}
          >
            <div className="flex flex-col gap-1">
              <h2 id={`cat-${c.id}`} className="m-0 text-2xl font-semibold">
                {c.title}
              </h2>
              <p className="m-0 text-slate-600">{c.description}</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((e) => (
                <ExampleCard key={e.id} example={e} priority={index++ < 3} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
