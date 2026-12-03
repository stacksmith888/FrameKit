"use client";

// The video half, loaded lazily (next/dynamic in Preview.tsx) so the Remotion Player is only
// downloaded when a video panel is on screen. Components play through their Remotion adapter
// with the same presentation as the web half; templates play as they render to MP4.
import type { ThemePresetName } from "@framekit/kit/theme";
import { ThemeProvider } from "@framekit/kit/theme";
import { frameTiming, type DemoKit } from "@framekit/studio/demos";
import { componentDuration, renderProps } from "@framekit/studio/props";
import { Player, Thumbnail, type RenderLoading } from "@remotion/player";
import { usePrefersReducedMotion } from "@framekit/kit/web/useWebProgress";
import { use, useMemo, type ComponentType } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  getInfo,
  loadItem,
  type ComponentDefinition,
  type ComponentInfo,
  type Size,
  type StartingItem,
  type TemplateInfo,
  type TemplateStart,
} from "../catalog";
import { splitTiming } from "../starting";
import { useAccess } from "../access";
import { hasPreviewWatermark } from "../gating";
import { loadOnce } from "../load";
import { frameStyle } from "./frame";
import { Watermark } from "./Watermark";
import type { Values } from "../values";

const browserFrame = getInfo("browser-frame") as ComponentInfo;

type ComponentCompositionProps = {
  values: Values;
  timing: { duration: number; delay: number };
  theme: ThemePresetName;
};

const loading: RenderLoading = () => <div className="h-full w-full animate-pulse bg-slate-800" />;

const FILL = { width: "100%", height: "100%" } as const;

/** How the Player behaves: shared by components and templates. */
type PlayerOptions = { speed: number; loop: boolean; autoPlay: boolean; allowFullscreen: boolean };

function ComponentVideo({
  item,
  values,
  theme,
  options,
}: {
  item: ComponentDefinition;
  values: Values;
  theme: ThemePresetName;
  options: PlayerOptions;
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
            {renderProps({
              name: item.name,
              spec: item.spec,
              K,
              t: frameTiming(fps),
              values: v,
              timing,
            })}
          </ThemeProvider>
        </AbsoluteFill>
      );
    }
    return PlaygroundComposition;
  }, [item.name, item.spec, Remote, Browser]);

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
      style={FILL}
      controls
      autoPlay={options.autoPlay}
      allowFullscreen={options.allowFullscreen}
      loop={options.loop}
      playbackRate={options.speed}
      renderLoading={loading}
      initiallyMuted
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
    />
  );
}

/** A component's video, once its definition (the props spec) is in. */
function LoadedComponentVideo({
  item,
  ...rest
}: {
  item: StartingItem;
  values: Values;
  theme: ThemePresetName;
  options: PlayerOptions;
}) {
  const loaded = use(loadItem(item.id)) as ComponentDefinition;
  return <ComponentVideo item={loaded} {...rest} />;
}

function TemplateVideo({
  item,
  values,
  theme,
  size,
  options,
}: {
  item: TemplateStart;
  values: Values;
  theme: ThemePresetName;
  size: Size;
  options: PlayerOptions;
}) {
  const template = use(loadOnce(`template:${item.id}`, (getInfo(item.id) as TemplateInfo).load));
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
      style={FILL}
      controls
      autoPlay={options.autoPlay}
      allowFullscreen={options.allowFullscreen}
      loop={options.loop}
      playbackRate={options.speed}
      renderLoading={loading}
      initiallyMuted
      spaceKeyToPlayOrPause={false}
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
  item: TemplateStart;
  values: Values;
  theme: ThemePresetName;
  size: Size;
}) {
  const template = use(loadOnce(`template:${item.id}`, (getInfo(item.id) as TemplateInfo).load));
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
      style={frameStyle(size)}
    />
  );
}

export default function VideoPreview({
  item,
  values,
  theme,
  speed,
  loop,
  size,
  pressedPlay,
}: {
  item: StartingItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  loop: boolean;
  size: Size;
  /** The visitor pressed play on this item's still: start at once. */
  pressedPlay: boolean;
}) {
  const reduced = usePrefersReducedMotion();
  const watermark = hasPreviewWatermark(item, useAccess());
  // Plays when the visitor pressed play; later items autoplay too, except for people who asked
  // for reduced motion (they press play). No fullscreen while watermarked, since fullscreen
  // shows the Player element without the overlay.
  const options: PlayerOptions = {
    speed,
    loop,
    autoPlay: pressedPlay || !reduced,
    allowFullscreen: !watermark,
  };
  const frame = item.kind === "component" ? item.sizes[0]! : size;
  return (
    <div className="relative" style={frameStyle(frame)}>
      {item.kind === "component" ? (
        <LoadedComponentVideo item={item} values={values} theme={theme} options={options} />
      ) : (
        <TemplateVideo item={item} values={values} theme={theme} size={size} options={options} />
      )}
      {watermark && <Watermark />}
    </div>
  );
}
