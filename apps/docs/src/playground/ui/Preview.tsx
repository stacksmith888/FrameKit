"use client";

// Preview area: toolbar (view, theme, background, speed, size, reset) and the web / video
// panels. Every panel reserves its final aspect ratio up front, so nothing shifts while code
// loads or when switching items.
import { presetNames, type ThemePresetName } from "@framekit/kit/theme";
import dynamic from "next/dynamic";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { track } from "../analytics";
import type { PlaygroundItem, Size, StartingItem } from "../catalog";
import {
  DEFAULT_THEME,
  SPEEDS,
  type PlaygroundDispatch,
  type PlaygroundState,
  type View,
} from "../state";
import { useAccess } from "../access";
import { hasPreviewWatermark } from "../gating";
import { initialOf, startingTheme } from "../starting";
import { sameValue } from "../values";
import { frameStyle } from "./frame";
import { Island } from "./Island";
import { Watermark } from "./Watermark";

function Skeleton({ size }: { size: Size }) {
  const tall = size.height > size.width;
  return (
    <div
      aria-hidden="true"
      className="mx-auto w-full rounded-md bg-slate-800/60 motion-safe:animate-pulse"
      style={{
        aspectRatio: `${size.width} / ${size.height}`,
        maxWidth: tall ? 360 : size.width === size.height ? 520 : "100%",
      }}
    />
  );
}

// Declared at module level so Next can split and preload them (see next/dynamic docs).
const VideoPreview = dynamic(() => import("./VideoPreview"), {
  ssr: false,
  loading: () => <Skeleton size={{ name: "", width: 16, height: 9 }} />,
});
const TemplatePoster = dynamic(() => import("./VideoPreview").then((m) => m.TemplatePoster), {
  ssr: false,
  loading: () => <Skeleton size={{ name: "", width: 16, height: 9 }} />,
});

// The web preview's code (the component's demo, the theme) is not needed to show the page: the
// server's HTML of it stays on screen, without React, until the page goes live (see Island.tsx).
// It loads then (Playground.tsx fetches it ahead); on the server it renders as usual.
export const loadWebPreview = () => import("./WebPreview");
const WebPreview = lazy(() => loadWebPreview().then((m) => ({ default: m.WebPreview })));

const GROUP = "flex rounded-lg bg-slate-100 p-0.5";
const SEG =
  "rounded-md px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-slate-900 aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-indigo-500";
const BUTTON =
  "rounded-md border whitespace-nowrap border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500";

const VIEWS: Array<{ id: View; label: string }> = [
  { id: "web", label: "Web" },
  { id: "video", label: "Video" },
  { id: "split", label: "Side by side" },
];

export function Toolbar({
  item,
  state,
  dispatch,
}: {
  item: StartingItem;
  state: PlaygroundState;
  dispatch: PlaygroundDispatch;
}) {
  return (
    <div
      className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2"
      aria-label="Preview options"
      role="toolbar"
    >
      <div role="group" aria-label="View" className={GROUP}>
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={state.view === v.id}
            onClick={() => {
              if (state.view !== v.id) track("view_change", { itemId: item.id, view: v.id });
              dispatch({ type: "view", view: v.id });
            }}
            className={SEG}
          >
            {v.label}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-xs text-slate-600">
        Theme
        <select
          value={state.theme}
          onChange={(e) => dispatch({ type: "theme", theme: e.target.value as ThemePresetName })}
          className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs capitalize focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {presetNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div role="group" aria-label="Page background" className={GROUP}>
        {(["light", "dark"] as const).map((bg) => (
          <button
            key={bg}
            type="button"
            aria-pressed={state.pageBg === bg}
            onClick={() => dispatch({ type: "pageBg", pageBg: bg })}
            className={`${SEG} capitalize`}
            aria-label={`${bg} page background`}
          >
            {bg}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Speed" className={GROUP}>
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={state.speed === s}
            onClick={() => dispatch({ type: "speed", speed: s })}
            className={SEG}
          >
            {s}×
          </button>
        ))}
      </div>
      {item.sizes.length > 1 && (
        <div role="group" aria-label="Video size" className={GROUP}>
          {item.sizes.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={state.size === i}
              onClick={() => dispatch({ type: "size", size: i })}
              className={SEG}
              title={`${s.width}×${s.height}`}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className={`${BUTTON} ml-auto`}
        onClick={() => dispatch({ type: "resetAll", item })}
      >
        Reset all
      </button>
    </div>
  );
}

function Panel({
  title,
  detail,
  actions,
  testId,
  children,
}: {
  title: string;
  detail: string;
  actions?: ReactNode;
  testId: string;
  children: ReactNode;
}) {
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-2" data-testid={testId}>
      <figcaption className="flex h-7 items-center justify-between gap-2 text-sm">
        <span className="truncate">
          <strong>{title}</strong> <code className="text-xs text-slate-500">{detail}</code>
        </span>
        {actions}
      </figcaption>
      {children}
    </figure>
  );
}

export function PreviewArea({
  item,
  loaded,
  state,
  dispatch,
  live,
}: {
  item: StartingItem;
  /** The item with its web adapter: on the server, and in the browser once live. */
  loaded: PlaygroundItem | undefined;
  state: PlaygroundState;
  /** False while the page shows the server's HTML of the web preview (see Island.tsx). */
  live: boolean;
  dispatch: PlaygroundDispatch;
}) {
  const [loop, setLoop] = useState(true);
  // The Remotion Player (the largest download here) loads when the visitor presses play on the
  // video panel's still, and then stays for later items. `pressedOn`: the item it was pressed on,
  // which starts playing at once.
  const [player, setPlayer] = useState<{ pressedOn: string } | null>(null);
  const watermark = hasPreviewWatermark(item, useAccess());
  const size = item.sizes[Math.min(state.size, item.sizes.length - 1)]!;
  const showWeb = state.view !== "video";
  const showVideo = state.view !== "web";

  // A template's still: the image rendered for the docs while its props and theme are as they
  // start, otherwise rendered from the edited props (with Remotion, loaded for that).
  const templateStill =
    item.kind === "template" ? (
      sameValue(state.committed, initialOf(item)) &&
      state.theme === startingTheme(item, DEFAULT_THEME) ? (
        // eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is
        <img
          src={`/posters/${item.id}-${size.name.toLowerCase()}.jpg`}
          alt={`${item.title}, ${size.name.toLowerCase()} format, poster frame`}
          width={size.width}
          height={size.height}
          decoding="async"
          className="block h-auto"
          style={frameStyle(size)}
        />
      ) : (
        <Suspense fallback={<Skeleton size={size} />}>
          <TemplatePoster
            key={item.id}
            item={item}
            values={state.committed}
            theme={state.theme}
            size={size}
          />
        </Suspense>
      )
    ) : null;

  const web =
    item.kind === "component" ? (
      <Panel
        title="Web"
        detail="@framekit/kit/web"
        testId="pg-web"
        actions={
          <button type="button" className={BUTTON} onClick={() => dispatch({ type: "replay" })}>
            Replay
          </button>
        }
      >
        {/* No Suspense: the loaded item carries its web adapter (see catalog.ts), and the
            preview's own code loads as the page goes live, in a transition, so the static HTML
            stays up until it is in. It opens on the finished state, like the docs demos, and
            animates from the first replay (Replay, another item, a speed change). */}
        <Island live={live}>
          {loaded?.kind === "component" && (
            <WebPreview
              key={`${item.id}-${state.replay}`}
              item={loaded}
              values={state.committed}
              theme={state.theme}
              speed={state.speed}
              settled={state.replay === 0}
            />
          )}
        </Island>
      </Panel>
    ) : (
      <Panel title="Web" detail="poster frame" testId="pg-web">
        {templateStill}
        <p className="m-0 text-xs opacity-75">
          Templates are videos. On a web page, use the poster frame or embed the MP4, or use the
          components they are built from.
        </p>
      </Panel>
    );

  // Before play: the video's last frame for components, drawn by the web adapter (the same
  // presentation and values; the kit's parity tests keep the two adapters alike), so it
  // follows edits and theme without Remotion; the template still for templates.
  const frame = item.kind === "component" ? item.sizes[0]! : size;
  const still = (
    <div className="relative" style={frameStyle(frame)}>
      {item.kind === "component" ? (
        <Island live={live}>
          {loaded?.kind === "component" && (
            <WebPreview
              key={item.id}
              item={loaded}
              values={state.committed}
              theme={state.theme}
              speed={state.speed}
              settled
            />
          )}
        </Island>
      ) : (
        templateStill
      )}
      {watermark && <Watermark />}
      <button
        type="button"
        onClick={() => setPlayer({ pressedOn: item.id })}
        aria-label="Play the video"
        className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-6 fill-current">
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
  );

  const video = (
    <Panel
      title="Video"
      detail={
        item.kind === "component"
          ? "@framekit/kit/remotion · Remotion Player"
          : `${size.width}×${size.height} · Remotion Player`
      }
      testId="pg-video"
      actions={
        <button
          type="button"
          className={BUTTON}
          aria-pressed={loop}
          onClick={() => setLoop((l) => !l)}
        >
          Loop {loop ? "on" : "off"}
        </button>
      }
    >
      {player ? (
        <Suspense fallback={<Skeleton size={size} />}>
          <VideoPreview
            key={item.id}
            item={item}
            values={state.committed}
            theme={state.theme}
            speed={state.speed}
            loop={loop}
            size={size}
            pressedPlay={player.pressedOn === item.id}
          />
        </Suspense>
      ) : (
        still
      )}
    </Panel>
  );

  return (
    <div
      id="pg-preview"
      className={`grid shrink-0 gap-6 rounded-xl p-4 transition-colors ${state.view === "split" ? "xl:grid-cols-2" : ""} ${
        state.pageBg === "dark"
          ? "bg-slate-950 text-slate-200 [&_code]:text-slate-400"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      {showWeb && web}
      {showVideo && video}
    </div>
  );
}
