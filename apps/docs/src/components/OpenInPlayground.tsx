import { IntentLink } from "./IntentLink";

/** Link from a docs page to the same item in the interactive playground. */
export function OpenInPlayground({ id }: { id: string }) {
  return (
    <IntentLink
      href={`/playground?item=${encodeURIComponent(id)}`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      Open in playground <span aria-hidden="true">→</span>
    </IntentLink>
  );
}
