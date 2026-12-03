"use client";

// Code export: Web, Remotion, Props JSON, Install and Render tabs for the committed (valid)
// values, with copy-to-clipboard. Pro items show a locked placeholder unless the visitor's
// license unlocks them; locked code is never generated in the browser (see gating.ts).
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useAccess } from "../access";
import { track } from "../analytics";
import type { PlaygroundItem } from "../catalog";
import { exportCode, type CodeTab, type CodeTabId } from "../codegen";
import { isCodeLocked, PLACEHOLDER_CODE, UNLOCK_HREF } from "../gating";
import type { PlaygroundState } from "../state";
import { useHighlighted } from "./highlight";

// shrink-0: the playground's middle column is a fixed-height flex column that scrolls; a panel
// that shrank to fit would cut the code off (its own scrolling area never gets shorter).
const FRAME =
  "shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] text-slate-200";
const CODE_AREA =
  "max-h-[480px] min-h-48 overflow-auto p-4 font-mono text-[13px] leading-relaxed [&_pre]:m-0 [&_pre]:!bg-transparent";

function CopyButton({ text, label, onCopy }: { text: string; label: string; onCopy: () => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          onCopy();
          await navigator.clipboard.writeText(text);
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 1500);
        }}
        className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-400"
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" className="sr-only">
        {copied ? `${label} copied to the clipboard` : ""}
      </span>
    </>
  );
}

function Code({ tab }: { tab: CodeTab }) {
  const area = useRef<HTMLDivElement>(null);
  const html = useHighlighted(tab.code, tab.lang, area);
  return html ? (
    <div ref={area} className={CODE_AREA} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div ref={area} className={CODE_AREA}>
      <pre>
        <code>{tab.code}</code>
      </pre>
    </div>
  );
}

function Locked({ item }: { item: PlaygroundItem }) {
  return (
    <section aria-labelledby="pg-code-title" className={`relative ${FRAME}`} data-testid="pg-code">
      <h2
        id="pg-code-title"
        className="m-0 border-b border-slate-800 px-4 py-2.5 text-sm font-semibold"
      >
        Code
      </h2>
      <div className="relative">
        <pre
          aria-hidden="true"
          className="m-0 min-h-48 p-4 font-mono text-[13px] leading-relaxed text-slate-400 blur-[3px] select-none"
        >
          {PLACEHOLDER_CODE}
        </pre>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/60 p-6 text-center">
          <p className="m-0 max-w-md text-sm text-white">
            {item.title} is part of FrameKit Pro. Preview and edit it here as much as you like; the
            Web, Remotion and render code come with Pro.
          </p>
          <Link
            href={UNLOCK_HREF}
            onClick={() => track("unlock_click", { itemId: item.id })}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Unlock with Pro
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CodePanel({ item, state }: { item: PlaygroundItem; state: PlaygroundState }) {
  const access = useAccess();
  if (isCodeLocked(item, access)) return <Locked item={item} />;
  return <Unlocked item={item} state={state} />;
}

function Unlocked({ item, state }: { item: PlaygroundItem; state: PlaygroundState }) {
  const id = useId();
  const size = item.sizes[Math.min(state.size, item.sizes.length - 1)]!;
  const tabs = useMemo(
    () => exportCode(item, state.committed, { theme: state.theme, size }),
    [item, state.committed, state.theme, size],
  );
  const [activeId, setActiveId] = useState<CodeTabId>("web");
  const refs = useRef(new Map<CodeTabId, HTMLButtonElement>());
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0]!;

  // Arrow keys, Home and End move between tabs (WAI-ARIA tabs pattern, automatic activation).
  const onKeyDown = (e: KeyboardEvent) => {
    const focused = tabs.findIndex((t) => refs.current.get(t.id) === e.target);
    const i = focused >= 0 ? focused : tabs.findIndex((t) => t.id === active.id);
    const next =
      e.key === "ArrowRight"
        ? (i + 1) % tabs.length
        : e.key === "ArrowLeft"
          ? (i - 1 + tabs.length) % tabs.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? tabs.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    const tab = tabs[next]!;
    setActiveId(tab.id);
    refs.current.get(tab.id)?.focus();
  };

  return (
    <section aria-label="Code" className={FRAME} data-testid="pg-code">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-2">
        <div
          role="tablist"
          aria-label="Code"
          className="flex overflow-x-auto"
          onKeyDown={onKeyDown}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                if (el) refs.current.set(t.id, el);
                else refs.current.delete(t.id);
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${t.id}`}
              aria-selected={t.id === active.id}
              aria-controls={`${id}-panel`}
              tabIndex={t.id === active.id ? 0 : -1}
              onClick={() => setActiveId(t.id)}
              className="border-b-2 border-transparent px-3 py-2.5 text-xs font-medium whitespace-nowrap text-slate-400 hover:text-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 aria-selected:border-indigo-400 aria-selected:text-white"
            >
              {t.label}
            </button>
          ))}
        </div>
        <CopyButton
          text={active.code}
          label={active.label}
          onCopy={() => track("code_copy", { itemId: item.id, tab: active.id })}
        />
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active.id}`}
        tabIndex={0}
        className="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400"
      >
        <Code tab={active} />
        {active.note && (
          <p className="m-0 border-t border-slate-800 px-4 py-2 text-xs text-slate-400">
            {active.note}
          </p>
        )}
      </div>
    </section>
  );
}
