"use client";

import type { ThemePresetName } from "@framekit/kit/web";
import { TEMPLATES } from "@framekit/studio/templates";
import { Player, Thumbnail } from "@remotion/player";
import type { ComponentType } from "react";
import { useState } from "react";
import { ThemePicker } from "./ThemePicker";

type AnyTemplate = (typeof TEMPLATES)[number];
type Props = Record<string, unknown> & { theme: ThemePresetName };

const FPS = 30;
const FORMATS = [
  { name: "Vertical", width: 1080, height: 1920 },
  { name: "Square", width: 1080, height: 1080 },
  { name: "Landscape", width: 1920, height: 1080 },
] as const;

function byId(id: string): AnyTemplate {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error(`unknown template ${id}`);
  return t;
}

/** The pieces the Player needs, typed loosely: each template has its own props type. */
function playable(t: AnyTemplate, theme?: ThemePresetName) {
  const props = { ...t.sample, ...(theme ? { theme } : {}) } as Props;
  return {
    component: t.component as unknown as ComponentType<Props>,
    props,
    durationInFrames: (t.duration as (p: Props) => number)(props),
  };
}

/** A template running in the Remotion Player, with format and theme switches. */
export function TemplatePlayer({ id }: { id: string }) {
  const t = byId(id);
  const [format, setFormat] = useState<(typeof FORMATS)[number]>(FORMATS[2]);
  const [theme, setTheme] = useState<ThemePresetName>(t.sample.theme);
  const p = playable(t, theme);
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
              {f.name} <span className="text-slate-500">{`${f.width}×${f.height}`}</span>
            </button>
          ))}
        </div>
        <ThemePicker value={theme} onChange={setTheme} />
      </div>
      <div
        className="flex justify-center rounded-xl bg-slate-950 p-4"
        data-testid="template-player"
      >
        <Player
          key={format.name}
          component={p.component}
          inputProps={p.props}
          durationInFrames={p.durationInFrames}
          fps={FPS}
          compositionWidth={format.width}
          compositionHeight={format.height}
          style={{
            width: "100%",
            maxWidth:
              format.width > format.height ? "100%" : format.width === format.height ? 560 : 400,
            aspectRatio: `${format.width} / ${format.height}`,
          }}
          controls
          loop
          spaceKeyToPlayOrPause={false}
          acknowledgeRemotionLicense
        />
      </div>
      <p className="m-0 text-sm text-slate-500">
        {(p.durationInFrames / FPS).toFixed(1)} seconds with the sample props. The length follows
        the props.
      </p>
    </section>
  );
}

/** A single still frame of a template, for cards. */
export function TemplateThumb({ id, seconds }: { id: string; seconds: number }) {
  const t = byId(id);
  const p = playable(t);
  return (
    <Thumbnail
      component={p.component}
      inputProps={p.props}
      compositionWidth={1920}
      compositionHeight={1080}
      durationInFrames={p.durationInFrames}
      fps={FPS}
      frameToDisplay={Math.min(p.durationInFrames - 1, Math.round(seconds * FPS))}
      style={{ width: "100%", aspectRatio: "16 / 9" }}
    />
  );
}
