// Event countdown: a square teaser that counts down to a launch, one number per second, with the
// date, a ticker of what's coming and a closing call to action. 1080×1080, 30 fps.
import { ease } from "@framekit/kit/core";
import {
  AnimatedCounter,
  KineticHeadline,
  TickerMarquee,
  TitleCard,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import {
  eventCountdownSchema,
  INTRO_SECONDS,
  totalSeconds,
  type EventCountdownProps,
} from "./schema";

const RING = 2 * Math.PI * 46;

/** The number, in a ring that drains once a second and a small pulse on each tick. */
function Countdown({ from }: { from: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = frame / fps;
  const within = elapsed - Math.floor(elapsed);
  const pulse = 1 + 0.07 * (1 - ease(Math.min(1, within * 4)));
  return (
    <div className="relative flex h-[440px] w-[440px] items-center justify-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r="46" fill="none" stroke="var(--fk-border)" strokeWidth="2.5" />
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="var(--fk-primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING * within}
        />
      </svg>
      <div style={{ transform: `scale(${pulse})` }}>
        {/* From N + 0.499 down to 0.5, linear: each whole number shows for one second. */}
        <AnimatedCounter
          from={from + 0.499}
          to={0.5}
          decimals={0}
          easing="linear"
          align="center"
          durationInFrames={from * fps}
          className="text-[230px] leading-none font-bold tracking-tight tabular-nums"
        />
      </div>
    </div>
  );
}

function FinalCard({ p }: { p: EventCountdownProps }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const pill = interpolate(frame, [s(0.5), s(0.9)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div className="flex flex-col items-center gap-[44px]">
      <KineticHeadline
        text={p.finalHeadline}
        effect="slam"
        durationInFrames={s(0.7)}
        className="text-[104px] leading-none font-bold tracking-tight"
      />
      <div
        className="flex items-center gap-[0.6em] rounded-full bg-fk-primary px-[1.1em] py-[0.55em] text-[36px] font-semibold text-fk-primary-foreground"
        style={{ opacity: pill, transform: `translateY(${(1 - pill) * 20}px)` }}
      >
        {p.cta.label}
        <span className="font-normal opacity-80">{p.cta.url}</span>
      </div>
    </div>
  );
}

export function EventCountdown(p: EventCountdownProps) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const countStart = s(INTRO_SECONDS);
  const finalStart = s(INTRO_SECONDS + p.countFrom);
  // The countdown fades out as the last card comes in.
  const swap = interpolate(frame, [finalStart - 6, finalStart + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <ThemeProvider theme={theme} className="relative h-full w-full overflow-hidden">
      <AbsoluteFill
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(50% 45% at 50% 52%, color-mix(in srgb, var(--fk-primary) 24%, transparent), transparent 72%)",
        }}
      />
      <AbsoluteFill className="items-center px-[90px] pt-[90px]">
        <TitleCard
          eyebrow={p.brand}
          title={p.headline}
          subtitle={p.date}
          showRule={false}
          durationInFrames={s(1.2)}
          delayInFrames={s(0.1)}
          className="text-[30px]"
        />
      </AbsoluteFill>
      <AbsoluteFill className="items-center justify-center pt-[110px]">
        <Sequence from={countStart} durationInFrames={finalStart - countStart + 6} layout="none">
          <div style={{ opacity: 1 - swap }}>
            <Countdown from={p.countFrom} />
          </div>
        </Sequence>
      </AbsoluteFill>
      <Sequence from={finalStart} name="Final">
        <AbsoluteFill className="items-center justify-center pt-[110px]" style={{ opacity: swap }}>
          <FinalCard p={p} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill className="justify-end pb-[70px]">
        <TickerMarquee
          label="Coming"
          items={p.ticker.map((text) => ({ text }))}
          fadeIn
          className="text-[30px]"
        />
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<EventCountdownProps> = ({ props }) => {
  const p = eventCountdownSchema.parse(props);
  return { durationInFrames: Math.round(totalSeconds(p) * 30), props: p };
};

export const example: ExampleModule<EventCountdownProps> = {
  component: EventCountdown,
  schema: eventCountdownSchema,
  props: props as EventCountdownProps,
  calculateMetadata,
};
