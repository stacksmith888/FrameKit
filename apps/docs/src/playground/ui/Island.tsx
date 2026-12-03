"use client";

// Server HTML that React leaves alone until it is wanted.
//
// On the server, <Island> renders its children like any wrapper. When the page hydrates, it
// renders an empty `dangerouslySetInnerHTML` instead: React treats such an element as a leaf,
// neither walking nor checking what's inside, so the server's markup stays on screen as plain
// HTML and the children's code doesn't run (or even load, when they're lazy). Once `live`, the
// children mount and replace it. The wrapper is `display: contents`, so it doesn't take part in
// the layout either way.
//
// The static markup has no event handlers. What the visitor does to it before the live version
// is in (focus, clicks, keys such as the arrows in a tab list, and text typed into a field) is
// noted and done again on the same control once live: found by its position in the markup,
// which the live render reproduces. Typed values go through the element's value setter and an
// input event, so React's onChange sees them. Before the page has hydrated there are no React
// handlers at all: clicks and keys are then recorded by an inline script (early-events.ts, on
// the `data-island` markup), and focus and typed values are read from the markup itself when
// going live (captureIslands()). Mounted after hydration (a client-side visit), the children
// render at once.
import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { CLICKABLE, NATIVE_KEYS as NATIVE, type EarlyWindow } from "./early-events";

type Path = number[];

/** Child indexes from `root` down to `el`, or null if `el` is not inside `root`. */
function pathTo(root: Element, el: Element | null): Path | null {
  const path: Path = [];
  let node = el;
  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) return null;
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return node === root ? path : null;
}

function follow(root: Element, path: Path): HTMLElement | null {
  let node: Element | undefined = root;
  for (const i of path) node = node?.children[i];
  return node instanceof HTMLElement ? node : null;
}

const isField = (el: Element) =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement;

const NATIVE_KEYS = new Set(NATIVE);

type Replay =
  | { kind: "click"; path: Path }
  | { kind: "key"; path: Path; init: KeyboardEventInit }
  | { kind: "value"; path: Path; value: string };

/** Sets a field's value the way typing does, so React's onChange runs. */
function typeValue(el: HTMLElement, value: string) {
  if (!isField(el) || el.value === value) return;
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set?.call(el, value);
  el.dispatchEvent(
    new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }),
  );
}

/** Adds a replay; for a field, its latest value is enough. */
function withReplay(queue: Replay[], r: Replay): Replay[] {
  const same = (q: Replay) =>
    r.kind === "value" && q.kind === "value" && q.path.join() === r.path.join();
  return [...queue.filter((q) => !same(q)), r];
}

/** True if a field no longer holds what the server rendered into it. */
function edited(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): boolean {
  if (el instanceof HTMLSelectElement)
    return [...el.options].some((o) => o.selected !== o.defaultSelected);
  if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
    return el.checked !== el.defaultChecked;
  }
  return el.value !== el.defaultValue;
}

// Static islands on the page, each with a check of what was done to its markup.
const statics = new Set<() => boolean>();

/**
 * Notes, in every static island, what its event handlers could not see: a focus or a value
 * typed before the page had hydrated. Returns true if anything was. Call before going live.
 */
export function captureIslands(): boolean {
  let touched = false;
  for (const capture of statics) touched = capture() || touched;
  return touched;
}

/** Quiet time after typing in a static field before it is swapped for the live one. */
const TYPING_PAUSE_MS = 400;
let waitingOnField = false;

/**
 * If the visitor is in a field of a static island, calls `go` once they pause typing or leave
 * it, and returns true: swapping the field mid-typing would lose a selection (select all, then
 * type) that can't be carried over to the live field. Otherwise returns false.
 */
export function afterTypingPause(go: () => void): boolean {
  const el = document.activeElement;
  if (!el || !isField(el) || !el.closest("[data-island]")) return false;
  if (waitingOnField) return true;
  waitingOnField = true;
  let timer = setTimeout(done, TYPING_PAUSE_MS);
  function again() {
    clearTimeout(timer);
    timer = setTimeout(done, TYPING_PAUSE_MS);
  }
  function done() {
    clearTimeout(timer);
    el!.removeEventListener("input", again);
    el!.removeEventListener("blur", done);
    waitingOnField = false;
    go();
  }
  el.addEventListener("input", again);
  el.addEventListener("blur", done);
  return true;
}

const subscribe = () => () => {};

/**
 * True if the calling component first rendered while the page hydrated (islands under it then
 * start as the server's HTML, until live), false after a client-side mount. True on the server.
 */
export function useStartedStatic(): boolean {
  // True while hydrating (React uses the server snapshot then), false for a client-side mount.
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  const [startedStatic] = useState(hydrating);
  return startedStatic;
}

export function Island({ live, children }: { live: boolean; children: ReactNode }) {
  const isStatic = useStartedStatic() && !live && typeof window !== "undefined";

  const ref = useRef<HTMLDivElement>(null);
  const focused = useRef<Path | null>(null);
  const replays = useRef<Replay[]>([]);

  useLayoutEffect(() => {
    if (!isStatic) return;
    // From here on this island's own handlers see events: the inline recorder stops.
    const w = window as EarlyWindow;
    w.__fkHydrated = true;
    const capture = () => {
      const root = ref.current;
      if (!root) return false;
      let touched = false;
      // Clicks and keys from before hydration (the server markup is still this root).
      const early = w.__fkEarly ?? [];
      w.__fkEarly = early.filter((e) => e.root !== root);
      for (const e of early) {
        if (e.root !== root) continue;
        const path = pathTo(root, e.el);
        if (!path) continue;
        touched = true;
        replays.current = withReplay(
          replays.current,
          e.kind === "click" ? { kind: "click", path } : { kind: "key", path, init: e.init },
        );
      }
      const active = document.activeElement;
      if (active && active !== root && root.contains(active)) {
        focused.current ??= pathTo(root, active);
        touched = true;
      }
      for (const el of root.querySelectorAll("input, textarea, select")) {
        if (!isField(el) || !edited(el)) continue;
        touched = true;
        const path = pathTo(root, el);
        if (!path) continue;
        const toggle =
          el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio");
        replays.current = withReplay(
          replays.current,
          toggle ? { kind: "click", path } : { kind: "value", path, value: el.value },
        );
      }
      return touched;
    };
    statics.add(capture);
    return () => {
      statics.delete(capture);
    };
  }, [isStatic]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (isStatic || !root) return;
    const focus = focused.current;
    const queue = replays.current;
    focused.current = null;
    replays.current = [];
    const active = document.activeElement;
    if (focus && (!active || active === document.body)) follow(root, focus)?.focus();
    for (const r of queue) {
      const el = follow(root, r.path);
      if (!el) continue;
      if (r.kind === "click") el.click();
      else if (r.kind === "value") typeValue(el, r.value);
      else el.dispatchEvent(new globalThis.KeyboardEvent("keydown", r.init));
    }
  }, [isStatic]);

  const note = (r: Replay) => {
    replays.current = withReplay(replays.current, r);
  };

  if (!isStatic) {
    return (
      // data-island: on the server markup only (hydration keeps it), for early-events.ts.
      <div
        ref={ref}
        className="contents"
        data-island={typeof window === "undefined" ? "" : undefined}
      >
        {children}
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className="contents"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: "" }}
      onFocus={(e) => {
        focused.current = pathTo(e.currentTarget, e.target as Element);
      }}
      onClick={(e: MouseEvent<HTMLDivElement>) => {
        const target = (e.target as Element).closest(CLICKABLE);
        const path = target && pathTo(e.currentTarget, target);
        if (!path) return;
        e.preventDefault();
        note({ kind: "click", path });
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        const target = e.target as Element;
        if (isField(target) || NATIVE_KEYS.has(e.key)) return;
        const path = pathTo(e.currentTarget, target);
        if (!path) return;
        e.preventDefault();
        const { key, code, shiftKey, ctrlKey, altKey, metaKey } = e;
        note({
          kind: "key",
          path,
          init: { key, code, shiftKey, ctrlKey, altKey, metaKey, bubbles: true, cancelable: true },
        });
      }}
      onInput={(e) => {
        const target = e.target as Element;
        const path = isField(target) && pathTo(e.currentTarget, target);
        if (path) note({ kind: "value", path, value: target.value });
      }}
    />
  );
}
