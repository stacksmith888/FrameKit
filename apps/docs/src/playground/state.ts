"use client";

// Playground state. Controls edit `draft` immediately (so typing stays smooth); the preview reads
// `committed`, which follows the draft ~150 ms after the last change, and only while the draft is
// valid. An invalid draft shows inline errors and leaves the last valid preview on screen.
import type { ThemePresetName } from "@framekit/kit/theme";
import { useEffect, useMemo, useReducer } from "react";
import { getItem, PLAYGROUND_ITEMS, type PlaygroundItem } from "./catalog";
import { formOf } from "./form";
import { DEFAULT_VIEW, startingSize, startingTheme, type ShareState, type View } from "./share";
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
  | { type: "select"; itemId: string }
  | { type: "change"; path: Path; value: unknown }
  | { type: "commit" }
  | { type: "theme"; theme: ThemePresetName }
  | { type: "view"; view: View }
  | { type: "size"; size: number }
  | { type: "speed"; speed: Speed }
  | { type: "pageBg"; pageBg: PageBg }
  | { type: "replay" }
  | { type: "resetAll" };

export const DEFAULT_THEME: ThemePresetName = "dark";

function freshFor(item: PlaygroundItem, theme: ThemePresetName) {
  const initial = formOf(item).initial;
  return {
    itemId: item.id,
    draft: initial,
    committed: initial,
    errors: new Map<string, string>() as Errors,
    theme: startingTheme(item, theme),
    size: startingSize(item),
  };
}

/** Where the playground starts: an item id (`?item=`) or a restored share link (`?s=`). */
export type StartAt = string | ShareState;

export function initialState(start: StartAt): PlaygroundState {
  if (typeof start !== "string") {
    const item = getItem(start.itemId)!;
    return {
      ...freshFor(item, DEFAULT_THEME),
      draft: start.values,
      committed: start.values,
      theme: start.theme,
      view: start.view,
      size: start.size,
      speed: 1,
      pageBg: "dark",
      replay: 0,
    };
  }
  const item = getItem(start) ?? PLAYGROUND_ITEMS[0]!;
  return {
    ...freshFor(item, DEFAULT_THEME),
    view: DEFAULT_VIEW,
    speed: 1,
    pageBg: "dark",
    replay: 0,
  };
}

function validate(item: PlaygroundItem, draft: Values): Errors {
  const res = formOf(item).schema.safeParse(draft);
  return res.success ? new Map() : errorsOf(res.error.issues);
}

function reducer(state: PlaygroundState, action: Action): PlaygroundState {
  const item = getItem(state.itemId)!;
  switch (action.type) {
    case "select": {
      const next = getItem(action.itemId);
      if (!next || next.id === state.itemId) return state;
      return { ...state, ...freshFor(next, state.theme), replay: state.replay + 1 };
    }
    case "change": {
      const draft = setIn(state.draft, action.path, action.value);
      return { ...state, draft, errors: validate(item, draft) };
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
        ...freshFor(item, DEFAULT_THEME),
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

  const item = useMemo(() => getItem(state.itemId)!, [state.itemId]);
  return { state, item, dispatch };
}

export type PlaygroundDispatch = ReturnType<typeof usePlayground>["dispatch"];
