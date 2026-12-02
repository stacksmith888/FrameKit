"use client";

// The video half, loaded lazily (next/dynamic in Preview.tsx) so the Remotion Player is only
// downloaded when a video panel is on screen. Components play through their Remotion adapter
// with the same presentation as the web half; templates play as they render to MP4.
import type { ThemePresetName } from "@framekit/kit/theme";
import { ThemeProvider } from "@framekit/kit/theme";
import { frameTiming, type DemoKit } from "@framekit/studio/demos";
import { componentDuration, renderProps } from "@framekit/studio/props";
import { Player, Thumbnail, type RenderLoading } from "@remotion/player";
import { use, useMemo, type ComponentType } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  getItem,
  type ComponentItem,
  type PlaygroundItem,
  type Size,
  type TemplateItem,
} from "../catalog";
import { splitTiming } from "../form";
import { loadOnce } from "../load";
import type { Values } from "../values";

const browserFrame = getItem("browser-frame") as ComponentItem;

type ComponentCompositionProps = {
  values: Values;
  timing: { duration: number; delay: number };
  theme: ThemePresetName;
};

const loading: RenderLoading = () => <div className="h-full w-full animate-pulse bg-slate-800" />;

/** Player sizing: fill the width, keep the composition's aspect ratio, cap tall formats. */
function playerStyle(size: Size) {
  const tall = size.height > size.width;
  return {
    width: "100%",
    maxWidth: tall ? 360 : size.width === size.height ? 520 : "100%",
    aspectRatio: `${size.width} / ${size.height}`,
    margin: "0 auto",
  } as const;
}

function ComponentVideo({
  item,
  values,
  theme,
  speed,
  loop,
}: {
  item: ComponentItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  loop: boolean;
}) {
  const Remote = use(loadOnce(`remotion:${item.name}`, item.loadRemotion));
  const Browser =
    item.frame === "browser"
      ? use(loadOnce("remotion:BrowserFrame", browserFrame.loadRemotion))
      : undefined;

  // One composition component per loaded item; it must keep its identity across prop edits.
  const Composition = useMemo(() => {
    const K = { BrowserFrame: Browser, [item.name]: Remote } as unknown as DemoKit;
    function PlaygroundComposition({ values: v, timing, theme: th }: ComponentCompositionProps) {
      const { fps } = useVideoConfig();
      return (
        <AbsoluteFill>
          <ThemeProvider theme={th} className="flex h-full w-full items-center justify-center">
            {renderProps({ name: item.name, K, t: frameTiming(fps), values: v, timing })}
          </ThemeProvider>
        </AbsoluteFill>
      );
    }
    return PlaygroundComposition;
  }, [item.name, Remote, Browser]);

  // Memoized so the Player only re-renders when the committed values change.
  const inputProps = useMemo(() => {
    const { props, timing } = splitTiming(values);
    return { values: props, timing, theme };
  }, [values, theme]);
  const size = item.sizes[0]!;
  return (
    <Player
      component={Composition}
      inputProps={inputProps}
      durationInFrames={componentDuration(inputProps.timing, item.fps)}
      fps={item.fps}
      compositionWidth={size.width}
      compositionHeight={size.height}
      style={playerStyle(size)}
      controls
      autoPlay
      loop={loop}
      playbackRate={speed}
      renderLoading={loading}
      initiallyMuted
      acknowledgeRemotionLicense
    />
  );
}

function TemplateVideo({
  item,
  values,
  theme,
  speed,
  loop,
  size,
}: {
  item: TemplateItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  loop: boolean;
  size: Size;
}) {
  const template = use(loadOnce(`template:${item.id}`, item.load));
  const inputProps = useMemo(() => ({ ...values, theme }), [values, theme]);
  const duration = useMemo(() => template.duration(inputProps), [template, inputProps]);
  return (
    <Player
      key={size.name}
      component={template.component as ComponentType<Values>}
      inputProps={inputProps}
      durationInFrames={duration}
      fps={item.fps}
      compositionWidth={size.width}
      compositionHeight={size.height}
      style={playerStyle(size)}
      controls
      autoPlay
      loop={loop}
      playbackRate={speed}
      renderLoading={loading}
      initiallyMuted
      acknowledgeRemotionLicense
    />
  );
}

/** A still of a template (its poster frame): what a template looks like on a web page. */
export function TemplatePoster({
  item,
  values,
  theme,
  size,
}: {
  item: TemplateItem;
  values: Values;
  theme: ThemePresetName;
  size: Size;
}) {
  const template = use(loadOnce(`template:${item.id}`, item.load));
  const inputProps = useMemo(() => ({ ...values, theme }), [values, theme]);
  const duration = template.duration(inputProps);
  return (
    <Thumbnail
      component={template.component as ComponentType<Values>}
      inputProps={inputProps}
      compositionWidth={size.width}
      compositionHeight={size.height}
      durationInFrames={duration}
      fps={item.fps}
      frameToDisplay={Math.min(duration - 1, Math.round(item.posterSeconds * item.fps))}
      style={playerStyle(size)}
    />
  );
}

export default function VideoPreview({
  item,
  ...rest
}: {
  item: PlaygroundItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  loop: boolean;
  size: Size;
}) {
  return item.kind === "component" ? (
    <ComponentVideo item={item} {...rest} />
  ) : (
    <TemplateVideo item={item} {...rest} />
  );
}
