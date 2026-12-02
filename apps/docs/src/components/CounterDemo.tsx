"use client";

import { presetNames, type ThemePresetName } from "@framekit/kit/web";
import {
  COUNTER_SHOWCASE_FRAMES,
  CounterShowcase,
  VIDEO,
  counterShowcaseDefaults,
} from "@framekit/studio/compositions";
import { Player } from "@remotion/player";
import { useState } from "react";
import { CounterScene } from "./CounterScene";

/** Side by side: the web adapter animating live, and the Remotion adapter in the Player. */
export function CounterDemo() {
  const [theme, setTheme] = useState<ThemePresetName>("dark");
  const [replay, setReplay] = useState(0);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm font-medium text-slate-500">Theme</span>
        {presetNames.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTheme(name)}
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
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <Player
              component={CounterShowcase}
              inputProps={{ ...counterShowcaseDefaults, theme }}
              durationInFrames={COUNTER_SHOWCASE_FRAMES}
              fps={VIDEO.fps}
              compositionWidth={VIDEO.width}
              compositionHeight={VIDEO.height}
              style={{ width: "100%", aspectRatio: "16 / 9" }}
              controls
              loop
              autoPlay
              initiallyMuted
              spaceKeyToPlayOrPause={false}
              acknowledgeRemotionLicense
            />
          </div>
        </figure>
      </div>
    </section>
  );
}
