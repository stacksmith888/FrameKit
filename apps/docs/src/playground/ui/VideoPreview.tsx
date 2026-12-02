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
  type ComponentInfo,
  type ComponentItem,
  type PlaygroundItem,
  type Size,
  type TemplateItem,
} from "../catalog";
import { splitTiming } from "../form";
import { useAccess } from "../access";
import { hasPreviewWatermark, WATERMARK_TEXT } from "../gating";
import { loadOnce } from "../load";
import type { Values } from "../values";

const browserFrame = getInfo("browser-frame") as ComponentInfo;

type ComponentCompositionProps = {
  values: Values;
  timing: { duration: number; delay: number };
  theme: ThemePresetName;
};

const loading: RenderLoading = () => <div className="h-full w-full animate-pulse bg-slate-800" />;

/** Frame sizing: fill the width, keep the composition's aspect ratio, cap tall formats. */
function frameStyle(size: Size) {
  const tall = size.height > size.width;
  return {
    width: "100%",
    maxWidth: tall ? 360 : size.width === size.height ? 520 : "100%",
    aspectRatio: `${size.width} / ${size.height}`,
    margin: "0 auto",
  } as const;
}

const FILL = { width: "100%", height: "100%" } as const;

/** How the Player behaves: shared by components and templates. */
type PlayerOptions = { speed: number; loop: boolean; autoPlay: boolean; allowFullscreen: boolean };

function ComponentVideo({
  item,
  values,
  theme,
  options,
}: {
  item: ComponentItem;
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

function TemplateVideo({
  item,
  values,
  theme,
  size,
  options,
}: {
  item: TemplateItem;
  values: Values;
  theme: ThemePresetName;
  size: Size;
  options: PlayerOptions;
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
      style={frameStyle(size)}
    />
  );
}

/** The Pro preview mark, over the video only; the Player stays usable underneath. */
function Watermark() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      data-testid="pg-watermark"
    >
      <span className="-rotate-12 rounded-md border border-white/30 bg-slate-950/35 px-4 py-2 text-[clamp(14px,3.2vw,30px)] font-bold tracking-wide whitespace-nowrap text-white/80 shadow-sm backdrop-blur-[1px] select-none">
        {WATERMARK_TEXT}
      </span>
    </div>
  );
}

export default function VideoPreview({
  item,
  values,
  theme,
  speed,
  loop,
  size,
}: {
  item: PlaygroundItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  loop: boolean;
  size: Size;
}) {
  const reduced = usePrefersReducedMotion();
  const watermark = hasPreviewWatermark(item, useAccess());
  // No autoplay for people who asked for reduced motion (they can press play); no fullscreen
  // while watermarked, since fullscreen shows the Player element without the overlay.
  const options: PlayerOptions = { speed, loop, autoPlay: !reduced, allowFullscreen: !watermark };
  const frame = item.kind === "component" ? item.sizes[0]! : size;
  return (
    <div className="relative" style={frameStyle(frame)}>
      {item.kind === "component" ? (
        <ComponentVideo item={item} values={values} theme={theme} options={options} />
      ) : (
        <TemplateVideo item={item} values={values} theme={theme} size={size} options={options} />
      )}
      {watermark && <Watermark />}
    </div>
  );
}
