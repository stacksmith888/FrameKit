"use client";

import { ThemeProvider } from "@framekit/kit/theme";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";

const loadPlaying = () => import("./HeroPlaying");
const HeroPlaying = lazy(loadPlaying);

/** What counts as the visitor starting to use the page. */
const INTERACTIONS = ["pointermove", "pointerdown", "touchstart", "keydown", "wheel", "scroll"];

/**
 * The hero: `still` (server HTML) until the visitor interacts with the page, then the same
 * scene with the web adapters, which animates from the start. The adapters' code (three
 * components) loads at that point; the still stays up meanwhile.
 */
export function HeroLive({ still }: { still: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (playing) return;
    const options = { capture: true, passive: true } as const;
    const start = () => {
      for (const type of INTERACTIONS) window.removeEventListener(type, start, options);
      // Swap once the code is in, so the still doesn't flicker to a fallback.
      loadPlaying().then(
        () => setPlaying(true),
        () => {},
      );
    };
    for (const type of INTERACTIONS) window.addEventListener(type, start, options);
    return () => {
      for (const type of INTERACTIONS) window.removeEventListener(type, start, options);
    };
  }, [playing]);

  return (
    <div className="contents" data-hero={playing ? "live" : "still"}>
      <ThemeProvider theme="midnight" className="rounded-2xl p-4 sm:p-6">
        {playing ? (
          <Suspense fallback={still}>
            <HeroPlaying />
          </Suspense>
        ) : (
          still
        )}
      </ThemeProvider>
    </div>
  );
}
