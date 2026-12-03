"use client";
// Tabs over server-rendered panels (e.g. highlighted source files). All panels are in the HTML;
// the inactive ones are hidden. Arrow keys, Home and End move between tabs (WAI-ARIA tabs).
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export function CodeTabs({
  label,
  tabs,
  panels,
}: {
  label: string;
  tabs: string[];
  panels: ReactNode[];
}) {
  const [active, setActive] = useState(0);
  const base = useId();
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const go = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: tabs.length - 1,
    };
    if (e.key in keys) {
      e.preventDefault();
      go(keys[e.key]!);
    }
  };
  return (
    <div className="space-y-3">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-1" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button
            key={t}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            className="rounded-md px-3 py-1.5 font-mono text-sm text-slate-600 hover:bg-slate-100 aria-selected:bg-slate-900 aria-selected:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {t}
          </button>
        ))}
      </div>
      {panels.map((p, i) => (
        <div
          key={tabs[i]}
          role="tabpanel"
          id={`${base}-panel-${i}`}
          aria-labelledby={`${base}-tab-${i}`}
          hidden={i !== active}
        >
          {p}
        </div>
      ))}
    </div>
  );
}
