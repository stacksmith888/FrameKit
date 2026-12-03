"use client";
// An example page's preview. First paint is the poster still in a box the size of the Player, so
// nothing shifts; the Remotion Player and the example's code load when the visitor presses play
// (fetched ahead on hover or focus of the button). Examples made in several sizes get a switcher.
import { lazy, Suspense, useState } from "react";

const loadLive = () => import("./ExamplePlayerLive");
const Live = lazy(loadLive);

export type PreviewSize = {
  name: string;
  ratio: string;
  width: number;
  height: number;
  poster: string;
};

function boxStyle(s: PreviewSize): React.CSSProperties {
  return {
    width: "100%",
    maxWidth: s.width > s.height ? "100%" : s.width === s.height ? 560 : 400,
    aspectRatio: `${s.width} / ${s.height}`,
  };
}

export function ExamplePreview({
  id,
  title,
  sizes,
}: {
  id: string;
  title: string;
  sizes: PreviewSize[];
}) {
  const [size, setSize] = useState(sizes[0]!);
  const [live, setLive] = useState(false);
  const preload = () =>
    void loadLive()
      .then((m) => m.preloadExample(id))
      .catch(() => {});

  const poster = (
    // eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is
    <img
      src={size.poster}
      alt={`${title}, ${size.ratio}, a frame from the video`}
      width={size.width / 2}
      height={size.height / 2}
      fetchPriority="high"
      decoding="async"
      className="h-full w-full object-cover"
    />
  );

  return (
    <section className="space-y-4" aria-label="Preview">
      {sizes.length > 1 && (
        <div
          role="group"
          aria-label="Size"
          className="flex w-fit gap-1 rounded-lg bg-slate-100 p-1"
        >
          {sizes.map((s) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={s.name === size.name}
              onClick={() => setSize(s)}
              className="rounded-md px-3 py-1 text-sm aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:shadow-sm"
            >
              {s.ratio} <span className="text-slate-600">{`${s.width}×${s.height}`}</span>
            </button>
          ))}
        </div>
      )}
      <div
        className="flex justify-center rounded-xl bg-slate-950 p-4"
        data-testid="example-player"
        data-live={live ? "true" : "false"}
      >
        <div style={boxStyle(size)} className="relative">
          {live ? (
            <Suspense fallback={poster}>
              <Live
                key={size.name}
                id={id}
                size={size}
                autoPlay
                initialFrame={0}
                style={{ width: "100%", height: "100%" }}
              />
            </Suspense>
          ) : (
            <>
              {poster}
              <button
                type="button"
                onClick={() => setLive(true)}
                onPointerEnter={preload}
                onFocus={preload}
                className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                aria-label={`Play the ${title} example`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 size-7 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
