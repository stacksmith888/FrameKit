// Tips listicle: "3 tips for faster React apps" as a vertical clip: the title, then each tip with
// its number, a line of explanation and a line of code, a progress bar along the top that fills
// tip by tip, captions of the voice-over, and a recap. 1080×1920, 30 fps, 30 seconds with three
// tips. No audio ships.
import { toCaptionWords } from "@framekit/kit/core";
import { Captions, Enter, KineticHeadline, StaggerList, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import {
  INTRO_SECONDS,
  OUTRO_SECONDS,
  TIP_SECONDS,
  tipStart,
  tipsListicleSchema,
  totalSeconds,
  type TipsListicleProps,
} from "./schema";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** One segment per tip, filling while that tip is on screen (like stories). */
function SegmentedProgress({ count }: { count: number }) {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <div className="flex w-full gap-[14px]" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const fill = interpolate(t, [tipStart(i), tipStart(i) + TIP_SECONDS], [0, 1], clamp);
        return (
          <div key={i} className="h-[10px] flex-1 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-fk-primary"
              style={{ width: `${fill * 100}%` }}
            />
          </div>
        );
      })}
    </div>
  );
}

function Intro({ p }: { p: TipsListicleProps }) {
  const s = useSeconds();
  return (
    <AbsoluteFill className="justify-center">
      <KineticHeadline
        text={p.title}
        emphasis={p.emphasis}
        emphasisColor="primary"
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(0.2)}
        className="text-[124px] leading-[1.02] font-black tracking-tight"
      />
    </AbsoluteFill>
  );
}

function Tip({ tip, n }: { tip: TipsListicleProps["tips"][number]; n: number }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const out = interpolate(frame, [s(TIP_SECONDS) - 8, s(TIP_SECONDS)], [1, 0], clamp);
  return (
    <AbsoluteFill className="justify-center gap-[44px]" style={{ opacity: out }}>
      <Enter effect="pop" durationInFrames={s(0.5)}>
        <span className="flex h-[132px] w-[132px] items-center justify-center rounded-full bg-fk-primary text-[76px] font-black text-fk-primary-foreground">
          {n}
        </span>
      </Enter>
      <KineticHeadline
        text={tip.title}
        effect="mask"
        durationInFrames={s(0.9)}
        delayInFrames={s(0.3)}
        className="text-[92px] leading-[1.05] font-bold tracking-tight"
      />
      <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.2)}>
        <p className="m-0 text-[46px] leading-snug text-fk-muted">{tip.detail}</p>
      </Enter>
      {tip.code && (
        <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.8)}>
          <code className="block rounded-[24px] border border-fk-border bg-fk-surface px-[32px] py-[24px] font-fk-mono text-[32px] leading-snug">
            {tip.code}
          </code>
        </Enter>
      )}
    </AbsoluteFill>
  );
}

function Recap({ p }: { p: TipsListicleProps }) {
  const s = useSeconds();
  return (
    <AbsoluteFill className="justify-center gap-[56px]">
      <StaggerList
        as="ol"
        items={p.tips.map((t) => t.title)}
        marker="number"
        gap="0.6em"
        durationInFrames={s(1.4)}
        className="m-0 p-0 text-[58px] font-semibold"
      />
      <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.3)}>
        <p className="m-0 text-[52px] font-bold text-fk-primary">{p.outro}</p>
      </Enter>
    </AbsoluteFill>
  );
}

export function TipsListicle(p: TipsListicleProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const outroFrom = s(tipStart(p.tips.length));
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      {/* Safe area for Reels, Shorts and TikTok: 250 px top, 420 px bottom, 90 px sides. */}
      <AbsoluteFill className="px-[90px] pt-[250px] pb-[420px]">
        <SegmentedProgress count={p.tips.length} />
        <div className="relative flex-1">
          <Sequence durationInFrames={s(INTRO_SECONDS)} name="Title">
            <Intro p={p} />
          </Sequence>
          {p.tips.map((tip, i) => (
            <Sequence
              key={i}
              from={s(tipStart(i))}
              durationInFrames={s(TIP_SECONDS)}
              name={`Tip ${i + 1}`}
            >
              <Tip tip={tip} n={i + 1} />
            </Sequence>
          ))}
          <Sequence from={outroFrom} durationInFrames={s(OUTRO_SECONDS)} name="Recap">
            <Recap p={p} />
          </Sequence>
        </div>
        <div className="flex h-[150px] items-end justify-center">
          <Captions
            words={toCaptionWords(p.narration)}
            activeStyle="color"
            activeColor="primary"
            maxCharsPerLine={30}
            maxLines={2}
            className="text-center text-[40px] font-semibold"
          />
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<TipsListicleProps> = ({ props }) => {
  const p = tipsListicleSchema.parse(props);
  return { durationInFrames: Math.round(totalSeconds(p) * FPS), props: p };
};

export const example: ExampleModule<TipsListicleProps> = {
  component: TipsListicle,
  schema: tipsListicleSchema,
  props: props as TipsListicleProps,
  calculateMetadata,
};
