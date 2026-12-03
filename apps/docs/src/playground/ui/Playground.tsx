"use client";

// /playground: catalog | preview + code | controls. The address bar always holds a link to what
// is on screen: `?item=` for the item and, once something differs from how it starts, `?s=`
// for the edits (see share.ts). It is kept current with replaceState, so the back button is not
// flooded with entries, and the Share button copies it.
//
// The page starts from plain data the server worked out (start.ts): the item and its starting
// values, and the state a share link restores. That is all hydration needs. The item's
// definition (schema, UI hints, web adapter: catalog.ts, loadItem) is what the controls, the
// code panel and the live previews run on; it comes with the panels' code once the visitor
// interacts (the switch waits for it), so zod and the schema are not part of the page's start.
// On the server, and on a client-side visit (no static HTML to show meanwhile), the page waits
// for it. Picking another item loads its definition first (fetched ahead on hover or focus in
// the sidebar) and then switches.
//
// Only the toolbar and the preview start with the page. The item list, the header, the controls
// and the code panel (generated form fields, code generation, dozens of buttons and inputs)
// are shown as the server's HTML, without React, until the visitor interacts with the page or
// changes something; then they load and take over (see Island.tsx). Nothing in them changes
// before that, and anything done to them meanwhile is replayed.
import { useSearchParams } from "next/navigation";
import {
  lazy,
  startTransition,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { TierBadge } from "@/components/TierBadge";
import { useAccess } from "../access";
import { track } from "../analytics";
import { loadCatalog, loadedItem, loadItem } from "../loaded";
import { encodeShare } from "../share";
import type { PlaygroundStart } from "../start";
import { DEFAULT_THEME, usePlayground, type PlaygroundDispatch } from "../state";
import { hasLocalImages } from "../values";
import { replayPageClicks } from "./early-events";
import { afterTypingPause, captureIslands, Island, useStartedStatic } from "./Island";
import { loadWebPreview, PreviewArea, Toolbar } from "./Preview";
import { ShareButton } from "./ShareButton";

const loadCodePanel = () => import("./CodePanel");
const loadControlsPanel = () => import("./ControlsPanel");
const loadSidebar = () => import("./Sidebar");
const CodePanel = lazy(() => loadCodePanel().then((m) => ({ default: m.CodePanel })));
const ControlsPanel = lazy(() => loadControlsPanel().then((m) => ({ default: m.ControlsPanel })));
const Sidebar = lazy(() => loadSidebar().then((m) => ({ default: m.Sidebar })));

/** What counts as the visitor starting to use the page. */
const INTERACTIONS = [
  "pointerdown",
  "pointermove",
  "touchstart",
  "keydown",
  "focusin",
  "wheel",
  "scroll",
] as const;

export function Playground({ start }: { start: PlaygroundStart }) {
  const params = useSearchParams();
  const requested = params.get("item");
  // Read once: later changes come from this page (replaceState) or are followed below.
  const [startItem] = useState(() => start.item);
  const { state, item, dispatch } = usePlayground({ item: startItem, shared: start.shared });

  // List, header, controls and code panel: static server HTML until `live` (see the note at the
  // top). Going live is a transition, so it renders in slices and the static HTML stays up
  // until the panels' code and the item's definition have arrived.
  const [live, setLive] = useState(false);
  const startedStatic = useStartedStatic();
  // The item with its definition, once the panels need it (a conditional use() is allowed).
  const loaded =
    loadedItem(state.itemId) ??
    (typeof window === "undefined" || !startedStatic || live
      ? use(loadItem(state.itemId))
      : undefined);
  const current = useRef(state.itemId);
  useEffect(() => {
    current.current = state.itemId;
  }, [state.itemId]);

  // Taps on the hydrated parts (toolbar, Edit props) from before hydration: done again now.
  useEffect(() => replayPageClicks(), []);
  const goLive = useCallback(() => {
    void loadItem(current.current).catch(() => {});
    void loadWebPreview();
    void loadCodePanel();
    void loadControlsPanel();
    void loadSidebar();
    const swap = () => {
      captureIslands();
      startTransition(() => setLive(true));
    };
    if (!afterTypingPause(swap)) swap();
  }, []);
  useEffect(() => {
    if (live) return;
    // Interaction before hydration, which no listener saw (a focused or edited field).
    if (captureIslands()) goLive();
    const options = { capture: true, passive: true } as const;
    for (const type of INTERACTIONS) window.addEventListener(type, goLive, options);
    return () => {
      for (const type of INTERACTIONS) window.removeEventListener(type, goLive, options);
    };
  }, [live, goLive]);
  // The server renders for an anonymous visitor. A signed-in customer's licenses arrive after
  // load and may unlock code: the code panel has to show that.
  const access = useAccess();
  useEffect(() => {
    if (access.proComponents || access.templates) goLive();
  }, [access, goLive]);
  // Every state change brings the panels to life: they show the state.
  const act = useCallback<PlaygroundDispatch>(
    (action) => {
      goLive();
      dispatch(action);
    },
    [dispatch, goLive],
  );

  // Shows item `id` once its definition is loaded. Only the latest request counts, so a slow
  // load can't replace an item picked after it.
  // Picking the item already on screen changes nothing (and doesn't bring the panels to life).
  const latest = useRef<string | null>(null);
  const show = useCallback(
    (id: string) => {
      latest.current = id;
      loadItem(id).then(
        (next) => {
          if (latest.current === id && next.id !== current.current) {
            act({ type: "select", item: next });
          }
        },
        // Nothing to switch to; picking it again retries the request.
        () => {},
      );
    },
    [act],
  );

  const select = useCallback(
    (id: string) => {
      if (id !== state.itemId) {
        // The list is live (it is how items are picked), so the catalog is already loaded.
        void loadCatalog().then(({ getInfo }) => {
          const next = getInfo(id);
          if (next) track("item_select", { itemId: id, tier: next.tier });
        });
      }
      show(id);
    },
    [show, state.itemId],
  );

  // Once per page load (a ref, not an effect dependency, so it also holds in Strict Mode).
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    track("playground_open", { itemId: startItem.id, shared: start.shared !== null });
  }, [start, startItem]);

  // Follow ?item= when it changes from outside (links within the site). Next also reports this
  // page's own replaceState calls (below), in a transition that can arrive after a later pick
  // and would switch back: the item this page last wrote, or a value the address bar no longer
  // holds, is not followed.
  const written = useRef(startItem.id);
  useEffect(() => {
    const inAddressBar = new URLSearchParams(window.location.search).get("item");
    if (!requested || requested === written.current || requested !== inAddressBar) return;
    void loadCatalog().then(({ getInfo }) => {
      if (getInfo(requested)) show(requested);
    });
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
    // Once live: the controls (and their Done button) may still be loading when it opens.
  }, [sheetOpen, live]);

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
    written.current = state.itemId;
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState(null, "", url);
    }
  }, [url, state.itemId]);

  return (
    <div
      data-pg=""
      className="grid min-h-[calc(100dvh-57px)] grid-cols-1 lg:h-[calc(100dvh-57px)] lg:grid-cols-[240px_minmax(0,1fr)_minmax(320px,380px)]"
    >
      <main className="order-1 flex min-w-0 flex-col gap-4 overflow-y-auto p-4 max-lg:pb-24 lg:order-2 lg:p-6">
        <Island live={live}>
          <header className="flex shrink-0 flex-wrap items-center gap-3">
            <h1 className="m-0 text-2xl font-bold tracking-tight">{item.title}</h1>
            <TierBadge tier={item.tier} />
            <span className="text-sm text-slate-500">{item.category}</span>
            {item.id === "changelog" && (
              <a
                href="/try"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Try it with your repository&apos;s release notes →
              </a>
            )}
            <div className="ml-auto">
              <ShareButton
                url={url}
                localImages={localImages}
                onShare={() => track("share_click", { itemId: item.id, localImages })}
              />
            </div>
          </header>
        </Island>
        <Toolbar item={item} state={state} dispatch={act} />
        <PreviewArea item={item} loaded={loaded} state={state} dispatch={act} live={live} />
        <Island live={live}>{loaded && <CodePanel item={loaded} state={state} />}</Island>
      </main>
      {/* The item list comes after <main> in the markup (CSS puts it first on large screens), so
          the preview and the code are parsed and painted first. Small screens: the list is below
          the preview and the props sheet starts off screen, so neither is laid out for the first
          paint (content-visibility: auto). */}
      <aside className="order-2 border-slate-200 max-lg:max-h-80 max-lg:border-t max-lg:[contain-intrinsic-size:auto_320px] max-lg:[content-visibility:auto] lg:order-1 lg:flex lg:min-h-0 lg:flex-col lg:border-r">
        <Island live={live}>
          <Sidebar selected={item.id} onSelect={select} />
        </Island>
      </aside>
      {/* Large screens: the right column. Small screens: a bottom sheet over the page, opened
          from the "Edit props" button, with the preview still visible above it. */}
      <aside
        id="pg-sheet"
        aria-label="Props"
        onKeyDown={(e) => {
          if (e.key === "Escape" && sheetOpen) closeSheet();
        }}
        className={`order-3 flex min-h-0 flex-col border-slate-200 bg-white lg:border-l max-lg:[content-visibility:auto] max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:h-[min(52dvh,520px)] max-lg:rounded-t-2xl max-lg:border-t max-lg:shadow-[0_-12px_40px_rgb(15_23_42/0.18)] max-lg:motion-safe:duration-200 ${
          // Visibility flips at once on open (so focus can move in) and after the slide on close.
          sheetOpen
            ? "max-lg:motion-safe:transition-transform"
            : "max-lg:invisible max-lg:translate-y-full max-lg:motion-safe:transition-[transform,visibility]"
        }`}
      >
        <Island live={live}>
          {loaded && (
            <ControlsPanel
              item={loaded}
              state={state}
              dispatch={act}
              onClose={closeSheet}
              closeRef={doneRef}
            />
          )}
        </Island>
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
