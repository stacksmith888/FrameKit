"use client";

// The generated controls of the selected item, in collapsible sections.
import { trackPropChange } from "../analytics";
import type { Ref } from "react";
import type { PlaygroundItem } from "../catalog";
import { formOf } from "../form";
import type { PlaygroundDispatch, PlaygroundState } from "../state";
import { ControlSection, type Change } from "./controls";

export function ControlsPanel({
  item,
  state,
  dispatch,
  onClose,
  closeRef,
}: {
  item: PlaygroundItem;
  state: PlaygroundState;
  dispatch: PlaygroundDispatch;
  /** Small screens: closes the bottom sheet the panel sits in. */
  onClose?: () => void;
  closeRef?: Ref<HTMLButtonElement>;
}) {
  const form = formOf(item);
  const onChange: Change = (path, value) => {
    trackPropChange(item.id, path);
    dispatch({ type: "change", path, value, schema: form.schema });
  };
  const errorCount = state.errors.size;
  return (
    <section aria-labelledby="pg-controls-title" className="flex min-h-0 flex-col">
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <h2 id="pg-controls-title" className="m-0 text-sm font-semibold">
          Props
        </h2>
        <p role="status" aria-live="polite" className="m-0 ml-auto text-xs">
          {errorCount > 0 ? (
            <span className="font-medium text-red-600">
              {errorCount === 1 ? "1 invalid value" : `${errorCount} invalid values`}: preview
              paused
            </span>
          ) : (
            <span className="text-slate-500">Edits update the preview live</span>
          )}
        </p>
        {onClose && (
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 lg:hidden"
          >
            Done
          </button>
        )}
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
