"use client";
// A template page's preview. First paint is a static poster (a still rendered from the template,
// public/posters) in a box the size of the Player, so nothing shifts. The Remotion Player and
// the templates (the heavy part) load only when wanted:
//   - pressing play, or changing the theme (the poster only exists in the default theme);
//   - scrolling the preview into view (a visitor scrolling down to it, not one landing on it);
// and their code is fetched ahead on hover or focus, so starting is quick.
import type { ThemePresetName } from "@framekit/kit/web";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ThemePicker } from "./ThemePicker";

const loadLive = () => import("./TemplatePlayerLive");
const Live = lazy(loadLive);

const FORMATS = [
  { name: "Vertical", width: 1080, height: 1920 },
  { name: "Square", width: 1080, height: 1080 },
  { name: "Landscape", width: 1920, height: 1080 },
] as const;
type Format = (typeof FORMATS)[number];

const FPS = 30;

function boxStyle(f: Format): React.CSSProperties {
  return {
    width: "100%",
    maxWidth: f.width > f.height ? "100%" : f.width === f.height ? 560 : 400,
    aspectRatio: `${f.width} / ${f.height}`,
  };
}

export function TemplatePreview(props: {
  id: string;
  slug: string;
  title: string;
  defaultTheme: ThemePresetName;
  posterSeconds: number;
  seconds: readonly [number, number];
}) {
  const [format, setFormat] = useState<Format>(FORMATS[2]);
  const [theme, setTheme] = useState(props.defaultTheme);
  const [live, setLive] = useState<{ autoPlay: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // Mount when the visitor scrolls the preview into view (not when the page opens with it
  // already on screen: that visitor sees the poster and can press play).
  useEffect(() => {
    const el = box.current;
    if (!el || live) return;
    let scrolled = false;
    let visible = false;
    const maybeMount = () => {
      if (scrolled && visible) setLive((l) => l ?? { autoPlay: false });
    };
    const onScroll = () => {
      scrolled = true;
      maybeMount();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting && entry.intersectionRatio >= 0.5;
        maybeMount();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [live]);

  const preload = () => void loadLive();
  const poster = (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is
    <img
      src={`/posters/${props.slug}-${format.name.toLowerCase()}.jpg`}
      alt={`${props.title} template, ${format.name.toLowerCase()} format`}
      width={format.width / 2}
      height={format.height / 2}
      fetchPriority="high"
      decoding="async"
      className="h-full w-full object-cover"
    />
  );

  return (
    <section className="space-y-4" aria-label="Template preview">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Format" className="flex gap-1 rounded-lg bg-slate-100 p-1">
          {FORMATS.map((f) => (
            <button
              key={f.name}
              type="button"
              aria-pressed={f.name === format.name}
              onClick={() => setFormat(f)}
              className="rounded-md px-3 py-1 text-sm aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:shadow-sm"
            >
              {f.name} <span className="text-slate-600">{`${f.width}×${f.height}`}</span>
            </button>
          ))}
        </div>
        <div onPointerEnter={preload} onFocusCapture={preload}>
          <ThemePicker
            value={theme}
            onChange={(next) => {
              setTheme(next);
              setLive((l) => l ?? { autoPlay: false });
            }}
          />
        </div>
      </div>
      <div
        className="flex justify-center rounded-xl bg-slate-950 p-4"
        data-testid="template-player"
        data-live={live ? "true" : "false"}
      >
        <div ref={box} style={boxStyle(format)} className="relative">
          {live ? (
            <Suspense fallback={poster}>
              <Live
                key={format.name}
                id={props.id}
                format={format}
                theme={theme}
                autoPlay={live.autoPlay}
                initialFrame={Math.round(props.posterSeconds * FPS)}
                style={{ width: "100%", height: "100%" }}
              />
            </Suspense>
          ) : (
            <>
              {poster}
              <button
                type="button"
                onClick={() => setLive({ autoPlay: true })}
                onPointerEnter={preload}
                onFocus={preload}
                className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                aria-label={`Play the ${props.title} template`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-7 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
      <p className="m-0 text-sm text-slate-600">
        About {props.seconds[0]}–{props.seconds[1]} seconds with the sample props. The length
        follows the props.
      </p>
    </section>
  );
}
