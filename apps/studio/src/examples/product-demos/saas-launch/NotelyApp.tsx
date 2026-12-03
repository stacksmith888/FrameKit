// The Notely app inside the browser window, drawn for this example (no screenshot): a sidebar
// with a search field and the notes, and the open note. Sizes are in em, so the BrowserFrame's
// font size scales it. Positions the cursor aims at are exported as percentages of the page.
import type { ReactNode } from "react";
import type { Note } from "./schema";

/** Where things are, in percent of the page area (for AnimatedCursor waypoints). */
export const TARGETS = {
  search: { x: 15, y: 10 },
  firstResult: { x: 14, y: 26 },
} as const;

export function NotelyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="6" y="4" width="46" height="56" rx="10" fill="var(--fk-primary)" />
      <path
        d="M40 4h2a10 10 0 0 1 10 10v2H44a4 4 0 0 1-4-4z"
        fill="var(--fk-primary-foreground)"
        opacity="0.5"
      />
      <rect x="15" y="22" width="26" height="5" rx="2.5" fill="var(--fk-primary-foreground)" />
      <rect
        x="15"
        y="32"
        width="20"
        height="5"
        rx="2.5"
        fill="var(--fk-primary-foreground)"
        opacity="0.8"
      />
      <rect
        x="15"
        y="42"
        width="14"
        height="5"
        rx="2.5"
        fill="var(--fk-primary-foreground)"
        opacity="0.6"
      />
    </svg>
  );
}

export function NotelyApp({
  name,
  notes,
  search,
  selected,
  openNote,
}: {
  name: string;
  notes: Note[];
  /** The search field (a TypingInput while it types). */
  search: ReactNode;
  /** Index in `notes` of the highlighted row, if any. */
  selected: number | null;
  /** The note in the editor, and its fade-in (0..1). */
  openNote: { note: Note; opacity: number } | null;
}) {
  return (
    <div className="absolute inset-0 flex bg-fk-background text-[0.8em] text-fk-foreground">
      <aside className="flex w-[32%] flex-col gap-[0.8em] border-r border-fk-border bg-fk-surface p-[1em]">
        <div className="flex items-center gap-[0.5em] font-semibold">
          <NotelyMark className="h-[1.4em] w-[1.4em]" />
          {name}
        </div>
        {search}
        <ul className="m-0 flex list-none flex-col gap-[0.4em] p-0">
          {notes.map((n, i) => (
            <li
              key={n.title}
              className={`flex flex-col gap-[0.15em] rounded-[0.6em] px-[0.7em] py-[0.55em] ${
                i === selected ? "bg-fk-primary text-fk-primary-foreground" : ""
              }`}
            >
              <span className="font-semibold">{n.title}</span>
              <span
                className={`truncate text-[0.85em] ${i === selected ? "opacity-85" : "text-fk-muted"}`}
              >
                {n.snippet}
              </span>
            </li>
          ))}
        </ul>
      </aside>
      <main className="flex flex-1 flex-col gap-[1em] p-[2em]">
        {openNote ? (
          <div className="flex flex-col gap-[0.9em]" style={{ opacity: openNote.opacity }}>
            <span className="w-fit rounded-full bg-fk-surface px-[0.8em] py-[0.2em] text-[0.8em] font-medium text-fk-primary">
              {openNote.note.tag}
            </span>
            <h3 className="m-0 text-[1.8em] leading-tight font-semibold">{openNote.note.title}</h3>
            <ul className="m-0 flex flex-col gap-[0.6em] pl-[1.2em] text-[1.05em]">
              {openNote.note.body.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-[0.8em]" aria-hidden="true">
            {[70, 92, 84, 60].map((w, i) => (
              <span
                key={i}
                className="h-[0.8em] rounded-full bg-fk-surface"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
