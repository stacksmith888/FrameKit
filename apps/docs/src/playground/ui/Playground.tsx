"use client";

// /playground: catalog | preview | controls. The selected item lives in ?item= (kept in sync
// with replaceState, so the back button is not flooded with entries).
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { TierBadge } from "@/components/TierBadge";
import { DEFAULT_ITEM_ID, getItem } from "../catalog";
import { usePlayground } from "../state";
import { ControlsPanel } from "./ControlsPanel";
import { PreviewArea, Toolbar } from "./Preview";
import { Sidebar } from "./Sidebar";

export function Playground() {
  const params = useSearchParams();
  const requested = params.get("item");
  const { state, item, dispatch } = usePlayground(
    getItem(requested) ? requested! : DEFAULT_ITEM_ID,
  );

  const select = useCallback(
    (id: string) => {
      dispatch({ type: "select", itemId: id });
      const url = new URL(window.location.href);
      url.searchParams.set("item", id);
      window.history.replaceState(null, "", url);
    },
    [dispatch],
  );

  // Follow ?item= when it changes from outside (links within the site).
  useEffect(() => {
    if (requested && getItem(requested)) dispatch({ type: "select", itemId: requested });
  }, [requested, dispatch]);

  return (
    <div className="grid min-h-[calc(100dvh-57px)] grid-cols-1 lg:h-[calc(100dvh-57px)] lg:grid-cols-[240px_minmax(0,1fr)_minmax(320px,380px)]">
      <aside className="order-2 border-slate-200 max-lg:max-h-80 max-lg:border-t lg:order-1 lg:flex lg:min-h-0 lg:flex-col lg:border-r">
        <Sidebar selected={item.id} onSelect={select} />
      </aside>
      <main className="order-1 flex min-w-0 flex-col gap-4 overflow-y-auto p-4 lg:order-2 lg:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <h1 className="m-0 text-2xl font-bold tracking-tight">{item.title}</h1>
          <TierBadge tier={item.tier} />
          <span className="text-sm text-slate-500">{item.category}</span>
        </header>
        <Toolbar item={item} state={state} dispatch={dispatch} />
        <PreviewArea item={item} state={state} dispatch={dispatch} />
      </main>
      <aside
        aria-label="Props"
        className="order-3 border-slate-200 max-lg:border-t lg:flex lg:min-h-0 lg:flex-col lg:border-l"
      >
        <ControlsPanel item={item} state={state} dispatch={dispatch} />
      </aside>
    </div>
  );
}
