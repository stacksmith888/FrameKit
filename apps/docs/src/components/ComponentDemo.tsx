"use client";

import type { ThemePresetName } from "@framekit/kit/web";
import { DemoComposition } from "@framekit/studio/compositions";
import { DEMO_STAGE, demoBySlug } from "@framekit/studio/demos";
import { Player } from "@remotion/player";
import { useState } from "react";
import { ThemePicker } from "./ThemePicker";
import { WebDemo } from "./WebDemo";

/** The same demo live on the web (left) and in the Remotion Player (right). */
export function ComponentDemo({ slug }: { slug: string }) {
  const [theme, setTheme] = useState<ThemePresetName>("dark");
  const [replay, setReplay] = useState(0);
  const demo = demoBySlug[slug];
  if (!demo) return null;

  return (
    <section className="space-y-4" aria-label="Live demo">
      <ThemePicker value={theme} onChange={setTheme} />
      <div className="grid gap-6 lg:grid-cols-2">
        <figure className="m-0 space-y-2">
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
          <div
            className="overflow-hidden rounded-xl border border-slate-200"
            data-testid="web-demo"
          >
            <WebDemo key={replay} slug={slug} theme={theme} />
          </div>
        </figure>
        <figure className="m-0 space-y-2">
          <figcaption className="flex h-8 items-center gap-1 text-sm">
            <strong>Video</strong> <code className="text-slate-500">@framekit/kit/remotion</code>
            <span className="text-slate-500">in the Remotion Player</span>
          </figcaption>
          <div
            className="overflow-hidden rounded-xl border border-slate-200"
            data-testid="video-demo"
          >
            <Player
              component={DemoComposition}
              inputProps={{ slug, theme }}
              durationInFrames={demo.durationInFrames}
              fps={DEMO_STAGE.fps}
              compositionWidth={DEMO_STAGE.width}
              compositionHeight={DEMO_STAGE.height}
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
