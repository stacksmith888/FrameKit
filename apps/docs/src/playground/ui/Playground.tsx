"use client";

// /playground: catalog | preview + code | controls. The address bar always holds a link to what
// is on screen: `?item=` for the item and, once something differs from how it starts, `?s=`
// for the edits (see share.ts). It is kept current with replaceState, so the back button is not
// flooded with entries, and the Share button copies it.
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TierBadge } from "@/components/TierBadge";
import { DEFAULT_ITEM_ID, getItem } from "../catalog";
import { hasLocalImages } from "../codegen";
import { decodeShare, encodeShare } from "../share";
import { DEFAULT_THEME, usePlayground, type StartAt } from "../state";
import { CodePanel } from "./CodePanel";
import { ControlsPanel } from "./ControlsPanel";
import { PreviewArea, Toolbar } from "./Preview";
import { ShareButton } from "./ShareButton";
import { Sidebar } from "./Sidebar";

export function Playground() {
  const params = useSearchParams();
  const requested = params.get("item");
  // Read once: later ?s= changes are this page's own replaceState calls.
  const [start] = useState<StartAt>(
    () => decodeShare(params.get("s")) ?? (getItem(requested) ? requested! : DEFAULT_ITEM_ID),
  );
  const { state, item, dispatch } = usePlayground(start);

  const select = useCallback((id: string) => dispatch({ type: "select", itemId: id }), [dispatch]);

  // Follow ?item= when it changes from outside (links within the site).
  useEffect(() => {
    if (requested && getItem(requested)) dispatch({ type: "select", itemId: requested });
  }, [requested, dispatch]);

  const url = useMemo(() => {
    const s = encodeShare(
      {
        itemId: state.itemId,
        values: state.committed,
        theme: state.theme,
        view: state.view,
        size: state.size,
      },
      DEFAULT_THEME,
    );
    const query = new URLSearchParams({ item: state.itemId });
    if (s) query.set("s", s);
    return `/playground?${query}`;
  }, [state.itemId, state.committed, state.theme, state.view, state.size]);

  useEffect(() => {
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState(null, "", url);
    }
  }, [url]);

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
          <div className="ml-auto">
            <ShareButton url={url} localImages={hasLocalImages(state.committed)} />
          </div>
        </header>
        <Toolbar item={item} state={state} dispatch={dispatch} />
        <PreviewArea item={item} state={state} dispatch={dispatch} />
        <CodePanel item={item} state={state} />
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
