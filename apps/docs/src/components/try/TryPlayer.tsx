"use client";
// The /try video: the Changelog template in the Remotion Player (under the preview watermark
// when paid plans are on).
// Loaded on demand (TryChangelog imports it lazily), so the page's first paint has no Remotion.
import type { ThemePresetName } from "@framekit/kit/web";
import { changelog } from "@framekit/studio/templates/changelog";
import { Player } from "@remotion/player";
import { useMemo, type ComponentType } from "react";
import { PAID_PLANS } from "@/lib/plans";
import { Watermark } from "@/playground/ui/Watermark";

type Props = Record<string, unknown> & { theme: ThemePresetName };
const FPS = 30;

export default function TryPlayer({
  props,
  format,
}: {
  props: Props;
  format: { width: number; height: number };
}) {
  const durationInFrames = useMemo(
    () => (changelog.duration as unknown as (p: Props) => number)(props),
    [props],
  );
  return (
    <>
      <Player
        component={changelog.component as unknown as ComponentType<Props>}
        inputProps={props}
        durationInFrames={durationInFrames}
        fps={FPS}
        compositionWidth={format.width}
        compositionHeight={format.height}
        style={{ width: "100%", height: "100%" }}
        controls
        autoPlay
        loop
        initiallyMuted
        spaceKeyToPlayOrPause={false}
        acknowledgeRemotionLicense
      />
      {PAID_PLANS && <Watermark />}
    </>
  );
}
