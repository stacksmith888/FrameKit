"use client";

import { presetNames, type ThemePresetName } from "@framekit/kit/web";
import { lazy, Suspense, useRef, useState } from "react";
import { CounterScene } from "./CounterScene";
import { useScrolledIntoView } from "./useScrolledIntoView";

const loadPlayer = () => import("./CounterPlayerLive");
const CounterPlayerLive = lazy(loadPlayer);

/**
 * Side by side: the web adapter animating live, and the Remotion adapter in the Player.
 *
 * The video side starts as a still of the last frame (apps/studio render:posters). The Player
 * (and Remotion) loads when the visitor scrolls to it, and then plays, as the web side does;
 * or on play, or on a theme change (the still exists in the default theme only). Its code is
 * fetched ahead on hover or focus. Landing on the page costs neither the download nor a
 * Player re-rendering every frame.
 */
export function CounterDemo() {
  const [theme, setTheme] = useState<ThemePresetName>("dark");
  const [replay, setReplay] = useState(0);
  const [video, setVideo] = useState<{ autoPlay: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useScrolledIntoView(box, !video, () => setVideo((v) => v ?? { autoPlay: true }));
  const preload = () => void loadPlayer();

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is
    <img
      src="/posters/counter-showcase.jpg"
      alt="Counter video, last frame: monthly recurring revenue $128,400"
      width={960}
      height={540}
      loading="lazy"
      decoding="async"
      className="block aspect-video h-auto w-full"
    />
  );

  return (
    <section className="space-y-6">
      <div
        className="flex flex-wrap items-center gap-2"
        onPointerEnter={preload}
        onFocusCapture={preload}
      >
        <span className="mr-2 text-sm font-medium text-slate-500">Theme</span>
        {presetNames.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              setTheme(name);
              setVideo((v) => v ?? { autoPlay: false });
            }}
            aria-pressed={theme === name}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm capitalize hover:bg-slate-50 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <figure className="space-y-3">
          <figcaption className="flex h-8 items-center justify-between text-sm">
            <span>
              <strong>Web</strong> <code className="text-slate-500">@framekit/kit/web</code>
            </span>
            <button
              type="button"
              onClick={() => setReplay((n) => n + 1)}
              className="rounded-md border border-slate-200 px-2.5 py-1 hover:bg-slate-50"
            >
              Replay
            </button>
          </figcaption>
          <CounterScene key={replay} theme={theme} />
        </figure>

        <figure className="space-y-3">
          <figcaption className="flex h-8 items-center gap-1 text-sm">
            <strong>Video</strong> <code className="text-slate-500">@framekit/kit/remotion</code> in
            the Remotion Player
          </figcaption>
          <div
            ref={box}
            className="relative aspect-video overflow-hidden rounded-xl border border-slate-200"
            data-testid="counter-video"
            data-live={video ? "true" : "false"}
          >
            {video ? (
              <Suspense fallback={poster}>
                <CounterPlayerLive theme={theme} autoPlay={video.autoPlay} />
              </Suspense>
            ) : (
              <>
                {poster}
                <button
                  type="button"
                  onClick={() => setVideo({ autoPlay: true })}
                  onPointerEnter={preload}
                  onFocus={preload}
                  className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  aria-label="Play the counter video"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-6 fill-current">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </figure>
      </div>
    </section>
  );
}
