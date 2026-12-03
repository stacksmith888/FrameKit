// Language race: a bar chart race of ten fictional programming languages over ten years, from
// props.json, with a "Sample data" label on screen the whole time and a closing card on the
// leader. 1920×1080, 30 fps; the length follows the number of periods.
import {
  AnimatedCounter,
  Enter,
  KineticHeadline,
  RaceBarChart,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import {
  HOLD_SECONDS,
  INTRO_SECONDS,
  leaderOf,
  raceBarLanguagesSchema,
  raceSeconds,
  totalSeconds,
  type RaceBarLanguagesProps,
} from "./schema";

const FPS = 30;

/** Always visible: invented numbers are labeled as such. */
function DataNote({ text }: { text: string }) {
  return (
    <div className="absolute top-[72px] right-[96px] flex items-center gap-3 rounded-full border border-fk-border bg-fk-surface px-6 py-2.5 text-[26px] font-medium text-fk-muted">
      <span className="h-3 w-3 rounded-full bg-fk-accent" aria-hidden="true" />
      {text}
    </div>
  );
}

function Race({ p }: { p: RaceBarLanguagesProps }) {
  const s = useSeconds();
  // The chart's own progress holds 6% at each end; stretch it so the periods step at
  // secondsPerPeriod, starting after the intro.
  const run = raceSeconds(p) / 0.88;
  const start = INTRO_SECONDS - run * 0.06;
  return (
    <AbsoluteFill className="px-[96px] pt-[72px] pb-[80px]">
      <Enter effect="rise" durationInFrames={s(0.6)} className="flex flex-col gap-3">
        <h1 className="m-0 text-[64px] leading-none font-semibold tracking-tight">{p.title}</h1>
        <p className="m-0 text-[32px] text-fk-muted">{p.subtitle}</p>
      </Enter>
      <div className="mt-[48px] flex-1">
        <RaceBarChart
          periods={p.periods}
          series={p.series}
          top={p.top}
          suffix={p.suffix}
          durationInFrames={s(run)}
          delayInFrames={Math.max(0, s(start))}
          className="text-[40px]"
        />
      </div>
    </AbsoluteFill>
  );
}

function Closing({ p }: { p: RaceBarLanguagesProps }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const leader = leaderOf(p);
  const fadeIn = interpolate(frame, [0, s(0.4)], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill
      className="items-start justify-center gap-[36px] bg-fk-background px-[160px]"
      style={{ opacity: fadeIn }}
    >
      <p className="m-0 text-[34px] font-semibold tracking-[0.12em] text-fk-muted uppercase">
        {leader.lastPeriod}
      </p>
      <KineticHeadline
        text={`${leader.name} takes the lead.`}
        emphasis={[leader.name]}
        emphasisColor="accent"
        effect="slide"
        durationInFrames={s(0.9)}
        delayInFrames={s(0.2)}
        className="text-[120px] leading-[1.05] font-semibold tracking-tight"
      />
      <p className="m-0 flex items-baseline gap-4 text-[44px] text-fk-muted">
        <AnimatedCounter
          from={0}
          to={leader.value}
          suffix={p.suffix}
          durationInFrames={s(1.2)}
          delayInFrames={s(0.6)}
          className="font-semibold text-fk-foreground tabular-nums"
        />
        <span>
          of new projects, up from #{leader.firstRank} in {leader.firstPeriod}
        </span>
      </p>
    </AbsoluteFill>
  );
}

export function RaceBarLanguages(p: RaceBarLanguagesProps) {
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, accent: p.accent ?? preset.colors.accent },
  };
  const outroFrom = Math.round((INTRO_SECONDS + raceSeconds(p) + HOLD_SECONDS) * FPS);
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <Sequence durationInFrames={outroFrom} name="Race">
        <Race p={p} />
      </Sequence>
      <Sequence from={outroFrom} name="Leader">
        <Closing p={p} />
      </Sequence>
      <DataNote text={p.dataNote} />
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<RaceBarLanguagesProps> = ({ props }) => {
  const p = raceBarLanguagesSchema.parse(props);
  return { durationInFrames: Math.round(totalSeconds(p) * FPS), props: p };
};

export const example: ExampleModule<RaceBarLanguagesProps> = {
  component: RaceBarLanguages,
  schema: raceBarLanguagesSchema,
  props: props as RaceBarLanguagesProps,
  calculateMetadata,
};
