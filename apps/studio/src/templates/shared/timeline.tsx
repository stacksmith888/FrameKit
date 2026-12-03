import { ease, segment } from "@framekit/kit/core";
import type { ReactNode } from "react";
import { AbsoluteFill, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { SAFE, TEMPLATE_FPS, useFormat } from "./format";

/** One scene of a template: how long it lasts and what it shows. */
export type Scene = {
  id: string;
  seconds: number;
  render: () => ReactNode;
};

const FADE_SECONDS = 0.4;

/** Total length of a list of scenes, in frames. */
export function scenesDuration(scenes: Scene[], fps = TEMPLATE_FPS): number {
  return scenes.reduce((sum, s) => sum + Math.round(s.seconds * fps), 0);
}

/**
 * Fades a scene out over its last frames, with a slight zoom. Pure function of the frame,
 * built from the kit's own easing helpers. The last scene stays on screen to the end.
 */
function SceneFrame({
  durationInFrames,
  fadeOut,
  children,
}: {
  durationInFrames: number;
  fadeOut: boolean;
  children: ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safe = SAFE[useFormat()];
  const fade = Math.round(FADE_SECONDS * fps);
  const out = fadeOut ? ease(segment(frame, durationInFrames - fade, durationInFrames - 1)) : 0;
  return (
    <AbsoluteFill
      style={{
        opacity: 1 - out,
        transform: `scale(${1 + out * 0.03})`,
        padding: `${safe.y}px ${safe.x}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

/**
 * Plays scenes back to back. Inside a scene, frame 0 is the start of that scene. Scene lengths
 * are in seconds, at the composition's frame rate (30 fps by default; a render may choose
 * another). The last scene runs to the end of the composition, so a total rounded at another
 * frame rate never leaves an empty frame or cuts a scene short.
 */
export function Scenes({ scenes }: { scenes: Scene[] }) {
  const { fps, durationInFrames: total } = useVideoConfig();
  const lengths = scenes.map((scene) => Math.round(scene.seconds * fps));
  const beforeLast = lengths.slice(0, -1).reduce((sum, d) => sum + d, 0);
  if (lengths.length > 0) lengths[lengths.length - 1] = Math.max(1, total - beforeLast);
  return (
    <Series>
      {scenes.map((scene, i) => {
        const d = lengths[i]!;
        return (
          <Series.Sequence key={scene.id} durationInFrames={d} name={scene.id}>
            <SceneFrame durationInFrames={d} fadeOut={i < scenes.length - 1}>
              {scene.render()}
            </SceneFrame>
          </Series.Sequence>
        );
      })}
    </Series>
  );
}
