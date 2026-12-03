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
// input event, so React's onChange sees them. Mounted after hydration (a client-side visit), the
// children render at once.
import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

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

/** Controls whose click does something: replayed once live. */
const CLICKABLE = 'button, [role="tab"], summary, input[type="checkbox"], input[type="radio"]';

const isField = (el: Element) =>
  el instanceof HTMLInputElement ||
  el instanceof HTMLTextAreaElement ||
  el instanceof HTMLSelectElement;

/** Keys the browser handles itself (focus moves, button activation, which becomes a click). */
const NATIVE_KEYS = new Set(["Tab", "Enter", " ", "Escape"]);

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

const subscribe = () => () => {};

export function Island({ live, children }: { live: boolean; children: ReactNode }) {
  // True while hydrating (React uses the server snapshot then), false for a client-side mount.
  const hydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  const [startedStatic] = useState(hydrating);
  const isStatic = startedStatic && !live && typeof window !== "undefined";

  const ref = useRef<HTMLDivElement>(null);
  const focused = useRef<Path | null>(null);
  const replays = useRef<Replay[]>([]);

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
    // A field's latest value is enough.
    const queue = replays.current.filter(
      (q) => !(r.kind === "value" && q.kind === "value" && q.path.join() === r.path.join()),
    );
    replays.current = [...queue, r];
  };

  if (!isStatic) {
    return (
      <div ref={ref} className="contents">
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
