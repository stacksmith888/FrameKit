"use client";
// The home page's CounterShowcase in the Remotion Player. Loaded on demand by CounterDemo
// (default export for React.lazy), so Remotion stays out of the home page's first load.
import type { ThemePresetName } from "@framekit/kit/web";
import {
  COUNTER_SHOWCASE_FRAMES,
  CounterShowcase,
  VIDEO,
  counterShowcaseDefaults,
} from "@framekit/studio/compositions";
import { Player } from "@remotion/player";

export default function CounterPlayerLive({
  theme,
  autoPlay,
}: {
  theme: ThemePresetName;
  autoPlay: boolean;
}) {
  return (
    <Player
      component={CounterShowcase}
      inputProps={{ ...counterShowcaseDefaults, theme }}
      durationInFrames={COUNTER_SHOWCASE_FRAMES}
      fps={VIDEO.fps}
      compositionWidth={VIDEO.width}
      compositionHeight={VIDEO.height}
      style={{ width: "100%", aspectRatio: "16 / 9" }}
      // Playing from the start, or paused on the last frame like the poster it replaces.
      initialFrame={autoPlay ? 0 : COUNTER_SHOWCASE_FRAMES - 1}
      autoPlay={autoPlay}
      controls
      loop
      initiallyMuted
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}
