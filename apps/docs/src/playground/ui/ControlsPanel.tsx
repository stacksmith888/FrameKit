"use client";

// The generated controls of the selected item, in collapsible sections.
import type { PlaygroundItem } from "../catalog";
import { formOf } from "../form";
import type { PlaygroundDispatch, PlaygroundState } from "../state";
import { ControlSection, type Change } from "./controls";

export function ControlsPanel({
  item,
  state,
  dispatch,
}: {
  item: PlaygroundItem;
  state: PlaygroundState;
  dispatch: PlaygroundDispatch;
}) {
  const form = formOf(item);
  const onChange: Change = (path, value) => dispatch({ type: "change", path, value });
  const errorCount = state.errors.size;
  return (
    <section aria-labelledby="pg-controls-title" className="flex min-h-0 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <h2 id="pg-controls-title" className="m-0 text-sm font-semibold">
          Props
        </h2>
        <p role="status" aria-live="polite" className="m-0 text-xs">
          {errorCount > 0 ? (
            <span className="font-medium text-red-600">
              {errorCount === 1 ? "1 invalid value" : `${errorCount} invalid values`}: preview
              paused
            </span>
          ) : (
            <span className="text-slate-500">Edits update the preview live</span>
          )}
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto" key={item.id}>
        {form.sections.map((s) => (
          <ControlSection
            key={s.title}
            title={s.title}
            fields={s.fields}
            values={state.draft}
            initial={form.initial}
            errors={state.errors}
            onChange={onChange}
            theme={state.theme}
          />
        ))}
      </div>
    </section>
  );
}
