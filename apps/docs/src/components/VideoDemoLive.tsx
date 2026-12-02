"use client";
// The Remotion Player for a component demo. Loaded on demand by ComponentDemo (default export for
// React.lazy): Remotion, the Player and the demo compositions stay out of the page's first load.
import type { ThemePresetName } from "@framekit/kit/web";
import { DemoComposition } from "@framekit/studio/compositions";
import { DEMO_STAGE, demoBySlug } from "@framekit/studio/demos";
import { Player } from "@remotion/player";

export default function VideoDemoLive({
  slug,
  theme,
  autoPlay,
}: {
  slug: string;
  theme: ThemePresetName;
  autoPlay: boolean;
}) {
  const demo = demoBySlug[slug];
  if (!demo) return null;
  return (
    <Player
      component={DemoComposition}
      inputProps={{ slug, theme }}
      durationInFrames={demo.durationInFrames}
      fps={DEMO_STAGE.fps}
      compositionWidth={DEMO_STAGE.width}
      compositionHeight={DEMO_STAGE.height}
      style={{ width: "100%", aspectRatio: "16 / 9" }}
      // Opens on the finished frame (like the poster it replaces) unless started by the visitor.
      initialFrame={autoPlay ? 0 : demo.durationInFrames - 1}
      autoPlay={autoPlay}
      controls
      loop
      initiallyMuted
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
