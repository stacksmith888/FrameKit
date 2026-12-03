"use client";

import { ThemeProvider, type ThemePresetName } from "@framekit/kit/theme";
import { DEMO_STAGE } from "@framekit/studio/demos";
import { lazy, Suspense, useState, type ReactNode } from "react";
import { ScaledStage } from "./ScaledStage";
import { ThemePicker } from "./ThemePicker";

const loadVideo = () => import("./VideoDemoLive");
const VideoDemoLive = lazy(loadVideo);
const loadWeb = () => import("./WebDemoLive");
const WebDemoLive = lazy(loadWeb);

/**
 * The same demo live on the web (left) and in the Remotion Player (right).
 *
 * Both open on the finished state and play only when asked: the web side with its Play button,
 * the video with its play button. Motion doesn't start without the visitor, and text is never
 * caught half faded in (which fails contrast checks).
 *
 * The web side first shows `still`: the finished state as server HTML (DemoStill), which the
 * theme picker restyles through the theme's CSS variables. The web adapters load when the demo
 * is played (fetched ahead on hover or focus of Play), and only those of the demo's components.
 *
 * The video side first shows a still of the demo's last frame (rendered by Remotion, see
 * apps/studio render:posters), which looks the same as the paused Player. Remotion, the Player
 * and the compositions load only when wanted: on play, or on a theme change (the still exists
 * in the default theme only). Their code is fetched ahead on hover or focus.
 */
export function ComponentDemo({
  slug,
  title,
  still,
}: {
  slug: string;
  title: string;
  /** The demo's finished state, rendered on the server (DemoStill). */
  still: ReactNode;
}) {
  const [theme, setTheme] = useState<ThemePresetName>("dark");
  // 0: finished state shown; each press of Play/Replay increments it and restarts the animation.
  const [replay, setReplay] = useState(0);
  const [video, setVideo] = useState<{ autoPlay: boolean } | null>(null);
  const preload = () => void loadVideo();

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is
    <img
      src={`/posters/components/${slug}.jpg`}
      alt={`${title} demo video, last frame`}
      width={640}
      height={360}
      decoding="async"
      className="block aspect-video h-auto w-full"
    />
  );

  return (
    <section className="space-y-4" aria-label="Live demo">
      <div onPointerEnter={preload} onFocusCapture={preload}>
        <ThemePicker
          value={theme}
          onChange={(next) => {
            setTheme(next);
            setVideo((v) => v ?? { autoPlay: false });
          }}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <figure className="m-0 space-y-2">
          <figcaption className="flex h-8 items-center justify-between text-sm">
            <span>
              <strong>Web</strong> <code className="text-slate-500">@framekit/kit/web</code>
            </span>
            <button
              type="button"
              onClick={() => setReplay((n) => n + 1)}
              onPointerEnter={() => void loadWeb()}
              onFocus={() => void loadWeb()}
              aria-label={`${replay === 0 ? "Play" : "Replay"} the web demo`}
              className="rounded-md border border-slate-200 px-2.5 py-1 hover:bg-slate-50"
            >
              {replay === 0 ? "Play" : "Replay"}
            </button>
          </figcaption>
          <div
            className="overflow-hidden rounded-xl border border-slate-200"
            data-testid="web-demo"
          >
            <ScaledStage width={DEMO_STAGE.width} height={DEMO_STAGE.height}>
              <ThemeProvider
                theme={theme}
                className="flex h-full w-full items-center justify-center"
              >
                {replay === 0 ? (
                  still
                ) : (
                  // The still stays up while the adapters load.
                  <Suspense fallback={still}>
                    <WebDemoLive key={replay} slug={slug} />
                  </Suspense>
                )}
              </ThemeProvider>
            </ScaledStage>
          </div>
        </figure>
        <figure className="m-0 space-y-2">
          <figcaption className="flex h-8 items-center gap-1 text-sm">
            <strong>Video</strong> <code className="text-slate-500">@framekit/kit/remotion</code>
            <span className="text-slate-500">in the Remotion Player</span>
          </figcaption>
          <div
            className="relative aspect-video overflow-hidden rounded-xl border border-slate-200"
            data-testid="video-demo"
            data-live={video ? "true" : "false"}
          >
            {video ? (
              <Suspense fallback={poster}>
                <VideoDemoLive slug={slug} theme={theme} autoPlay={video.autoPlay} />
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
                  aria-label="Play the video demo"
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
