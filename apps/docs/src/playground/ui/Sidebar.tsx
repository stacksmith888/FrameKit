"use client";

// The catalog: searchable, grouped by category, with Free / Pro badges.
import { useId, useMemo, useState } from "react";
import { TierBadge } from "@/components/TierBadge";
import { ITEM_INFOS, loadItem, PLAYGROUND_CATEGORIES } from "../catalog";

const COUNTS = {
  components: ITEM_INFOS.filter((i) => i.kind === "component").length,
  templates: ITEM_INFOS.filter((i) => i.kind === "template").length,
};

const prefetch = (id: string) => void loadItem(id).catch(() => {});

export function Sidebar({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const searchId = useId();
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (text: string) => text.toLowerCase().includes(q);
    return PLAYGROUND_CATEGORIES.map((category) => ({
      category,
      items: ITEM_INFOS.filter(
        (i) =>
          i.category === category && (!q || match(i.title) || match(i.name) || match(category)),
      ),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  return (
    <nav aria-label="Playground items" className="flex min-h-0 flex-col">
      <div className="border-b border-slate-200 p-3">
        <label htmlFor={searchId} className="sr-only">
          Search components and templates
        </label>
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${COUNTS.components} components, ${COUNTS.templates} templates`}
          className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-200"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {groups.length === 0 && <p className="px-2 text-sm text-slate-500">No matches.</p>}
        {groups.map((g) => (
          <section key={g.category} aria-labelledby={`${searchId}-${g.category}`} className="mb-3">
            <h2
              id={`${searchId}-${g.category}`}
              className="m-0 px-2 py-1 text-xs font-semibold tracking-wide text-slate-500 uppercase"
            >
              {g.category}
            </h2>
            <ul className="m-0 list-none p-0">
              {g.items.map((i) => (
                <li key={i.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(i.id)}
                    // Fetch the item's definition ahead, so picking it switches at once.
                    onPointerEnter={() => prefetch(i.id)}
                    onFocus={() => prefetch(i.id)}
                    aria-current={i.id === selected ? "true" : undefined}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500 aria-[current=true]:bg-indigo-50 aria-[current=true]:font-semibold aria-[current=true]:text-indigo-900"
                  >
                    <span className="truncate">{i.title}</span>
                    <TierBadge tier={i.tier} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
