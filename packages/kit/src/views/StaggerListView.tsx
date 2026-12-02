import type { ReactNode, Ref } from "react";
import { cx } from "../core/cx.js";
import { entranceStyle } from "../core/enter.js";
import { staggerListState, type StaggerListOptions } from "../core/staggerList.js";

export type StaggerListViewProps = StaggerListOptions & {
  /** The items, in order. Strings or any React content. */
  items: ReactNode[];
  /** List element. Default `"ul"`. */
  as?: "ul" | "ol" | "div";
  /** Space between items, any CSS length. Default `"0.6em"`. */
  gap?: string;
  /** Extra classes for the list. */
  className?: string;
};

function Marker({ kind, index, scale }: { kind: string; index: number; scale: number }) {
  const style = { transform: `scale(${scale})` };
  if (kind === "dot")
    return (
      <span
        className="mt-[0.45em] h-[0.45em] w-[0.45em] shrink-0 rounded-full bg-fk-primary"
        style={style}
      />
    );
  if (kind === "check")
    return (
      <span
        className="mt-[0.05em] flex h-[1.3em] w-[1.3em] shrink-0 items-center justify-center rounded-full bg-fk-primary text-fk-primary-foreground"
        style={style}
      >
        <svg
          viewBox="0 0 20 20"
          className="h-[0.8em] w-[0.8em]"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 10.5 8.5 14 15 7" />
        </svg>
      </span>
    );
  return (
    <span
      className="mt-[0.05em] flex h-[1.4em] w-[1.4em] shrink-0 items-center justify-center rounded-full bg-fk-primary text-[0.8em] font-semibold text-fk-primary-foreground tabular-nums"
      style={style}
    >
      {index + 1}
    </span>
  );
}

/** Draws one frame of the StaggerList: items enter one after another. */
export function StaggerListView({
  progress,
  ref,
  items,
  as: Tag = "ul",
  gap = "0.6em",
  className,
  ...p
}: StaggerListViewProps & { progress: number; ref?: Ref<HTMLElement> }) {
  const states = staggerListState(progress, items.length, p);
  const Item = Tag === "div" ? "div" : "li";
  const marker = p.marker ?? "none";
  return (
    <Tag
      ref={ref as never /* any HTMLElement; observed only */}
      className={cx("fk-stagger-list m-0 flex list-none flex-col p-0", className)}
      style={{ gap }}
    >
      {items.map((item, i) => (
        <Item key={i} className="flex items-start gap-[0.65em]" style={entranceStyle(states[i]!)}>
          {marker !== "none" && (
            <span aria-hidden="true" className="contents">
              <Marker kind={marker} index={i} scale={states[i]!.marker} />
            </span>
          )}
          <div className="min-w-0 flex-1">{item}</div>
        </Item>
      ))}
    </Tag>
  );
}
