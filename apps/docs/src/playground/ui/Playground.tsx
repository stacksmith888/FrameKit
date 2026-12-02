"use client";

// /playground: catalog | preview + code | controls. The address bar always holds a link to what
// is on screen: `?item=` for the item and, once something differs from how it starts, `?s=`
// for the edits (see share.ts). It is kept current with replaceState, so the back button is not
// flooded with entries, and the Share button copies it.
//
// Each item's definition (schema, sample props) is loaded when the item is opened (loadItem in
// catalog.ts). The page suspends until the starting item's has arrived: on the server that is
// part of rendering, in the browser it delays hydration of the playground until the small
// chunk is in. Picking another item loads its definition first (fetched ahead on hover or focus
// in the sidebar) and then switches.
import { useSearchParams } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TierBadge } from "@/components/TierBadge";
import { track } from "../analytics";
import { DEFAULT_ITEM_ID, getInfo, loadItem } from "../catalog";
import { hasLocalImages } from "../codegen";
import { encodeShare, parseShare, restoreShare, type SharedLink } from "../share";
import { DEFAULT_THEME, usePlayground } from "../state";
import { CodePanel } from "./CodePanel";
import { ControlsPanel } from "./ControlsPanel";
import { PreviewArea, Toolbar } from "./Preview";
import { ShareButton } from "./ShareButton";
import { Sidebar } from "./Sidebar";

export function Playground() {
  const params = useSearchParams();
  const requested = params.get("item");
  // Read once: later ?s= changes are this page's own replaceState calls.
  const [start] = useState<{ itemId: string; link: SharedLink | null }>(() => {
    const link = parseShare(params.get("s"));
    if (link) return { itemId: link.itemId, link };
    return { itemId: getInfo(requested) ? requested! : DEFAULT_ITEM_ID, link: null };
  });
  const startItem = use(loadItem(start.itemId));
  const { state, item, dispatch } = usePlayground({
    item: startItem,
    shared: start.link && restoreShare(start.link, startItem),
  });

  // Shows item `id` once its definition is loaded. Only the latest request counts, so a slow
  // load can't replace an item picked after it.
  const latest = useRef<string | null>(null);
  const show = useCallback(
    (id: string) => {
      latest.current = id;
      loadItem(id).then(
        (next) => {
          if (latest.current === id) dispatch({ type: "select", item: next });
        },
        // Nothing to switch to; picking it again retries the request.
        () => {},
      );
    },
    [dispatch],
  );

  const select = useCallback(
    (id: string) => {
      const next = getInfo(id);
      if (next && id !== state.itemId) track("item_select", { itemId: id, tier: next.tier });
      show(id);
    },
    [show, state.itemId],
  );

  // Once per page load (a ref, not an effect dependency, so it also holds in Strict Mode).
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    track("playground_open", { itemId: start.itemId, shared: start.link !== null });
  }, [start]);

  // Follow ?item= when it changes from outside (links within the site).
  useEffect(() => {
    if (requested && getInfo(requested)) show(requested);
  }, [requested, show]);

  // Small screens: the props bottom sheet. Opening moves focus into it, closing moves it back.
  const [sheetOpen, setSheetOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    toggleRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!sheetOpen) return;
    doneRef.current?.focus({ preventScroll: true });
    // Keep the preview in view above the sheet.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("pg-preview")
      ?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  }, [sheetOpen]);

  const localImages = hasLocalImages(state.committed);
  const url = useMemo(() => {
    const s = encodeShare(
      item,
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
  }, [item, state.itemId, state.committed, state.theme, state.view, state.size]);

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
      <main className="order-1 flex min-w-0 flex-col gap-4 overflow-y-auto p-4 max-lg:pb-24 lg:order-2 lg:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <h1 className="m-0 text-2xl font-bold tracking-tight">{item.title}</h1>
          <TierBadge tier={item.tier} />
          <span className="text-sm text-slate-500">{item.category}</span>
          <div className="ml-auto">
            <ShareButton
              url={url}
              localImages={localImages}
              onShare={() => track("share_click", { itemId: item.id, localImages })}
            />
          </div>
        </header>
        <Toolbar item={item} state={state} dispatch={dispatch} />
        <PreviewArea item={item} state={state} dispatch={dispatch} />
        <CodePanel item={item} state={state} />
      </main>
      {/* Large screens: the right column. Small screens: a bottom sheet over the page, opened
          from the "Edit props" button, with the preview still visible above it. */}
      <aside
        id="pg-sheet"
        aria-label="Props"
        onKeyDown={(e) => {
          if (e.key === "Escape" && sheetOpen) closeSheet();
        }}
        className={`order-3 flex min-h-0 flex-col border-slate-200 bg-white lg:border-l max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:h-[min(52dvh,520px)] max-lg:rounded-t-2xl max-lg:border-t max-lg:shadow-[0_-12px_40px_rgb(15_23_42/0.18)] max-lg:motion-safe:duration-200 ${
          // Visibility flips at once on open (so focus can move in) and after the slide on close.
          sheetOpen
            ? "max-lg:motion-safe:transition-transform"
            : "max-lg:invisible max-lg:translate-y-full max-lg:motion-safe:transition-[transform,visibility]"
        }`}
      >
        <ControlsPanel
          item={item}
          state={state}
          dispatch={dispatch}
          onClose={closeSheet}
          closeRef={doneRef}
        />
      </aside>
      <button
        ref={toggleRef}
        type="button"
        aria-controls="pg-sheet"
        aria-expanded={sheetOpen}
        onClick={() => setSheetOpen(true)}
        className="fixed right-4 bottom-4 z-30 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 lg:hidden"
      >
        Edit props
        {state.errors.size > 0 && (
          <span className="ml-2 rounded-full bg-red-500 px-1.5 py-0.5 text-xs">
            {state.errors.size}
          </span>
        )}
      </button>
    </div>
  );
}
