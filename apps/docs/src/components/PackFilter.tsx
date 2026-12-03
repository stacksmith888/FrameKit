import { PACKS } from "@/lib/catalog-index";

const OPTIONS = [{ id: "all", label: "All" }, ...PACKS] as const;

/**
 * Shows all items, only the original set, or only Pack 2. Plain radio buttons styled as pills;
 * CSS hides the other cards (globals.css, `.fk-pack-filter`), so the page needs no script.
 * Put it inside the element with the `fk-pack-filter` class that holds the cards.
 */
export function PackFilter({ counts }: { counts: Record<"all" | "core" | "pack2", number> }) {
  return (
    <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
      <legend className="sr-only">Show</legend>
      {OPTIONS.map((o) => (
        <label
          key={o.id}
          className="cursor-pointer rounded-full border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 select-none hover:bg-slate-50 has-checked:border-indigo-600 has-checked:bg-indigo-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo-600"
        >
          <input
            type="radio"
            name="pack"
            id={`pack-${o.id}`}
            value={o.id}
            defaultChecked={o.id === "all"}
            className="sr-only"
          />
          {o.label} <span className="opacity-75">({counts[o.id]})</span>
        </label>
      ))}
    </fieldset>
  );
}
