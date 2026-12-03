"use client";

// Playground state. Controls edit `draft` immediately (so typing stays smooth); the preview reads
// `committed`, which follows the draft ~150 ms after the last change, and only while the draft is
// valid. An invalid draft shows inline errors and leaves the last valid preview on screen.
// The page starts from plain data (an item's starting values, see start.ts), so this module
// needs no schema: a change carries the schema it is checked against (the controls have it).
// Selecting another item loads it first (catalog.ts, loadItem).
import type { ThemePresetName } from "@framekit/kit/theme";
import { useEffect, useReducer } from "react";
import type { z } from "zod";
import type { StartingItem } from "./catalog";
import { loadedItem } from "./loaded";
import { DEFAULT_VIEW, type ShareState, type View } from "./share";
import { initialOf, startingSize, startingTheme } from "./starting";
import { errorsOf, setIn, type Errors, type Path, type Values } from "./values";

export type { View };
export type Speed = 0.5 | 1 | 2;
export type PageBg = "light" | "dark";

export const SPEEDS: readonly Speed[] = [0.5, 1, 2];
export const COMMIT_DELAY_MS = 150;

export type PlaygroundState = {
  itemId: string;
  draft: Values;
  committed: Values;
  errors: Errors;
  theme: ThemePresetName;
  view: View;
  /** Index into the item's sizes. */
  size: number;
  speed: Speed;
  pageBg: PageBg;
  /** Bumped to restart the web preview. */
  replay: number;
};

type Action =
  | { type: "select"; item: StartingItem }
  | { type: "change"; path: Path; value: unknown; schema: z.ZodType }
  | { type: "commit" }
  | { type: "theme"; theme: ThemePresetName }
  | { type: "view"; view: View }
  | { type: "size"; size: number }
  | { type: "speed"; speed: Speed }
  | { type: "pageBg"; pageBg: PageBg }
  | { type: "replay" }
  | { type: "resetAll"; item: StartingItem };

export const DEFAULT_THEME: ThemePresetName = "dark";

function freshFor(item: StartingItem, theme: ThemePresetName) {
  const initial = initialOf(item);
  return {
    itemId: item.id,
    draft: initial,
    committed: initial,
    errors: new Map<string, string>() as Errors,
    theme: startingTheme(item, theme),
    size: startingSize(item),
  };
}

/** Where the playground starts: an item, and the state a share link (`?s=`) restores for it. */
export type StartAt = { item: StartingItem; shared: ShareState | null };

export function initialState({ item, shared }: StartAt): PlaygroundState {
  const base = {
    ...freshFor(item, DEFAULT_THEME),
    view: DEFAULT_VIEW,
    speed: 1 as Speed,
    pageBg: "dark" as PageBg,
    replay: 0,
  };
  if (!shared) return base;
  return {
    ...base,
    draft: shared.values,
    committed: shared.values,
    theme: shared.theme,
    view: shared.view,
    size: shared.size,
  };
}

function validate(schema: z.ZodType, draft: Values): Errors {
  const res = schema.safeParse(draft);
  return res.success ? new Map() : errorsOf(res.error.issues);
}

function reducer(state: PlaygroundState, action: Action): PlaygroundState {
  switch (action.type) {
    case "select": {
      const next = action.item;
      if (next.id === state.itemId) return state;
      return { ...state, ...freshFor(next, state.theme), replay: state.replay + 1 };
    }
    case "change": {
      const draft = setIn(state.draft, action.path, action.value);
      return { ...state, draft, errors: validate(action.schema, draft) };
    }
    case "commit":
      return state.errors.size === 0 && state.committed !== state.draft
        ? { ...state, committed: state.draft }
        : state;
    case "theme":
      return { ...state, theme: action.theme };
    case "view":
      return { ...state, view: action.view };
    case "size":
      return { ...state, size: action.size };
    case "speed":
      return { ...state, speed: action.speed, replay: state.replay + 1 };
    case "pageBg":
      return { ...state, pageBg: action.pageBg };
    case "replay":
      return { ...state, replay: state.replay + 1 };
    case "resetAll":
      return {
        ...state,
        ...freshFor(action.item, DEFAULT_THEME),
        speed: 1,
        replay: state.replay + 1,
      };
  }
}

export function usePlayground(start: StartAt) {
  const [state, dispatch] = useReducer(reducer, start, initialState);

  // Debounced commit of a valid draft.
  useEffect(() => {
    if (state.draft === state.committed || state.errors.size > 0) return;
    const timer = setTimeout(() => dispatch({ type: "commit" }), COMMIT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state.draft, state.committed, state.errors]);

  // The item on screen: the starting one, until another is selected (once loaded).
  const item = loadedItem(state.itemId) ?? start.item;
  return { state, item, dispatch };
}

export type PlaygroundDispatch = ReturnType<typeof usePlayground>["dispatch"];
