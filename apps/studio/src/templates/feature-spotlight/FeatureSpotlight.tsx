import { cameraZoomState } from "@framekit/kit/core";
import * as R from "@framekit/kit/remotion";
import { Img, useCurrentFrame } from "remotion";
import { featureSpotlightMeta } from "../meta";
import { useByFormat, useFormat } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { FeatureSpotlightProps } from "./schema";

type P = FeatureSpotlightProps;

const SPOT_SECONDS = 1.8;
const ZOOM_SECONDS = 2.6;
const RATIO = "16 / 10";

function Shot({ p }: { p: P }) {
  return <Img src={asset(p.screenshot)} alt="" className="h-full w-full object-cover object-top" />;
}

/** Browser frame sized for the format; the content area takes the child's aspect ratio. */
function useFrameWidth() {
  return useByFormat({ vertical: "w-full", square: "w-[860px]", landscape: "w-[1180px]" });
}

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-10 text-center">
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
        <div className="text-[34px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
          New in {p.product.name}
        </div>
      </R.Enter>
      <R.KineticHeadline
        text={p.feature.name}
        effect="slam"
        durationInFrames={s(1.4)}
        delayInFrames={s(0.3)}
        className={`max-w-[10em] ${format === "landscape" ? "text-[150px]" : "text-[124px]"} text-balance`}
      />
      {p.feature.tagline && (
        <R.WordReveal
          text={p.feature.tagline}
          durationInFrames={s(1)}
          delayInFrames={s(1.4)}
          className="max-w-[20em] text-[46px] text-fk-muted text-balance"
        />
      )}
    </Center>
  );
}

function Spotlight({ p }: { p: P }) {
  const s = R.useSeconds();
  const width = useFrameWidth();
  return (
    <Center>
      <R.BrowserFrame
        url={p.product.url}
        aspectRatio="auto"
        durationInFrames={s(0.8)}
        className={`shrink-0 text-[26px] ${width}`}
      >
        <R.SpotlightMask
          spots={p.highlights}
          aspectRatio={RATIO}
          durationInFrames={s(SPOT_SECONDS * p.highlights.length)}
          delayInFrames={s(0.8)}
          className="text-[40px]"
        >
          <Shot p={p} />
        </R.SpotlightMask>
      </R.BrowserFrame>
    </Center>
  );
}

function Tour({ p }: { p: P }) {
  const s = R.useSeconds();
  const frame = useCurrentFrame();
  const format = useFormat();
  const width = useFrameWidth();
  const delay = s(0.3);
  const duration = s(ZOOM_SECONDS * p.highlights.length + 1);
  // The caption follows the region the camera is holding on (same core state as CameraZoom).
  const cam = cameraZoomState(Math.min(1, Math.max(0, (frame - delay) / duration)), {
    regions: p.highlights,
  });
  const active = cam.active >= 0 ? p.highlights[cam.active] : undefined;
  return (
    <Center className={format === "vertical" ? "gap-16" : "gap-10"}>
      <div
        className={`shrink-0 overflow-hidden rounded-fk border border-fk-border shadow-2xl ${width}`}
      >
        <R.CameraZoom
          regions={p.highlights}
          maxZoom={3}
          aspectRatio={RATIO}
          durationInFrames={duration}
          delayInFrames={delay}
        >
          <Shot p={p} />
        </R.CameraZoom>
      </div>
      <div
        className="flex min-h-[3.4em] flex-col items-center gap-2 text-center text-[44px]"
        style={{ opacity: active ? 1 : 0 }}
      >
        <div className="font-bold">{active?.label ?? " "}</div>
        {active?.detail && (
          <div className="max-w-[24em] text-[0.7em] text-fk-muted">{active.detail}</div>
        )}
      </div>
    </Center>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  const cta = p.cta ?? "Try it today";
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        durationInFrames={s(1.6)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.KineticHeadline
        text={cta}
        emphasis={[cta.split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(1.2)}
        className="text-[96px]"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.2)}>
        <div className="text-[40px] font-semibold text-fk-primary">{p.product.url}</div>
      </R.Enter>
    </Center>
  );
}

export const featureSpotlight = defineTemplate<P>({
  ...featureSpotlightMeta,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 3.2, render: () => <Intro p={p} /> },
    {
      id: "spotlight",
      seconds: 1.6 + SPOT_SECONDS * p.highlights.length,
      render: () => <Spotlight p={p} />,
    },
    { id: "tour", seconds: 1.6 + ZOOM_SECONDS * p.highlights.length, render: () => <Tour p={p} /> },
    { id: "cta", seconds: 4, render: () => <Cta p={p} /> },
  ],
});
