"use client";
// The Remotion Player for an example page. Loaded on demand by ExamplePreview (it brings in
// Remotion and the example's code), never on first paint. The length comes from the example's
// calculateMetadata, as when it renders.
import { getExample } from "@framekit/studio/examples/catalog";
import { EXAMPLE_LOADERS } from "@framekit/studio/examples/loaders";
import type { ExampleModule } from "@framekit/studio/examples";
import { Player } from "@remotion/player";
import { use } from "react";

export const FPS = 30;

type Loaded = { module: ExampleModule; props: Record<string, unknown>; durationInFrames: number };

const loaded = new Map<string, Promise<Loaded>>();

/** The example's module and its length with the sample props: requested once per page. */
function loadExample(id: string, compositionId: string): Promise<Loaded> {
  let p = loaded.get(id);
  if (!p) {
    const load = EXAMPLE_LOADERS[id];
    if (!load) throw new Error(`unknown example ${id}`);
    // Examples that call an API play their recorded response here (catalog offlineProps).
    const offline = getExample(id)?.offlineProps ?? {};
    p = load().then(async (module) => {
      const props = { ...module.props, ...offline };
      const meta = await module.calculateMetadata({
        props,
        defaultProps: module.props,
        abortSignal: new AbortController().signal,
        compositionId,
        isRendering: false,
      });
      return {
        module,
        props: meta.props ?? props,
        durationInFrames: meta.durationInFrames ?? FPS * 10,
      };
    });
    loaded.set(id, p);
    p.catch(() => loaded.delete(id));
  }
  return p;
}

/** Starts fetching an example's code (on hover or focus of the play button). */
export const preloadExample = (id: string) => void loadExample(id, id).catch(() => {});

export default function ExamplePlayerLive(props: {
  id: string;
  size: { name: string; width: number; height: number };
  autoPlay: boolean;
  initialFrame: number;
  style: React.CSSProperties;
}) {
  const {
    module,
    props: inputProps,
    durationInFrames,
  } = use(loadExample(props.id, `${props.id}-${props.size.name}`));
  return (
    <Player
      component={module.component}
      inputProps={inputProps}
      durationInFrames={durationInFrames}
      fps={FPS}
      compositionWidth={props.size.width}
      compositionHeight={props.size.height}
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
