"use client";
// The Remotion Player for a template page. Loaded on demand by TemplatePreview (it pulls in
// Remotion and every template), never on first paint.
import type { ThemePresetName } from "@framekit/kit/web";
import { TEMPLATES } from "@framekit/studio/templates";
import { Player } from "@remotion/player";
import type { ComponentType } from "react";

type Props = Record<string, unknown> & { theme: ThemePresetName };
export const FPS = 30;

export default function TemplatePlayerLive(props: {
  id: string;
  format: { name: string; width: number; height: number };
  theme: ThemePresetName;
  autoPlay: boolean;
  initialFrame: number;
  style: React.CSSProperties;
}) {
  const t = TEMPLATES.find((x) => x.id === props.id);
  if (!t) throw new Error(`unknown template ${props.id}`);
  const inputProps = { ...t.sample, theme: props.theme } as Props;
  const durationInFrames = (t.duration as (p: Props) => number)(inputProps);
  return (
    <Player
      component={t.component as unknown as ComponentType<Props>}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      fps={FPS}
      compositionWidth={props.format.width}
      compositionHeight={props.format.height}
      initialFrame={Math.min(props.initialFrame, durationInFrames - 1)}
      autoPlay={props.autoPlay}
      style={props.style}
      controls
      loop
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
