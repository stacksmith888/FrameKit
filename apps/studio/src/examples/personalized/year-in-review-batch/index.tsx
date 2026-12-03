// Year in review, one per customer: "Your 2026 with Fernwood Coffee" for each row of
// customers.csv (50 fictional customers). props.json holds the first row; the batch script
// renders a video for every row (pnpm examples:batch year-in-review-batch).
// 1080×1920, 30 fps, 18 seconds.
import { AnimatedCounter, Enter, KineticHeadline, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Series, useCurrentFrame } from "remotion";
import type { ExampleModule } from "../../types";
import { MONTHS } from "./batch";
import props from "./props.json";
import {
  SCENES,
  SECONDS,
  visitEvery,
  yearInReviewBatchSchema,
  type YearInReviewBatchProps,
} from "./schema";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A scene that fades out over its last frames. */
function Scene({ seconds, children }: { seconds: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const end = Math.round(seconds * FPS);
  const opacity = interpolate(frame, [end - 8, end], [1, 0], clamp);
  return (
    <AbsoluteFill className="justify-center gap-[40px]" style={{ opacity }}>
      {children}
    </AbsoluteFill>
  );
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="m-0 text-[40px] font-semibold tracking-[0.1em] text-fk-primary uppercase">
    {children}
  </p>
);

function Cup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <path
        d="M44 18c-6 8 6 10 0 18M60 14c-6 8 6 10 0 18M76 18c-6 8 6 10 0 18"
        fill="none"
        stroke="var(--fk-muted)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M22 46h68v24a30 30 0 0 1-30 30h-8a30 30 0 0 1-30-30z" fill="var(--fk-primary)" />
      <path
        d="M90 54h6a12 12 0 0 1 0 24h-8"
        fill="none"
        stroke="var(--fk-primary)"
        strokeWidth="7"
      />
      <rect x="14" y="102" width="92" height="7" rx="3.5" fill="var(--fk-border)" />
    </svg>
  );
}

export function YearInReviewBatch(p: YearInReviewBatchProps) {
  const s = useSeconds();
  const c = p.customer;
  const first = c.name.split(" ")[0]!;
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const top = MONTHS.indexOf(c.top_month);
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(70% 45% at 50% 40%, color-mix(in srgb, var(--fk-primary) 20%, transparent), transparent 70%)",
        }}
      />
      {/* Safe area for Reels, Shorts and TikTok: 250 px top, 420 px bottom, 90 px sides. */}
      <AbsoluteFill className="px-[90px] pt-[250px] pb-[420px]">
        <div className="flex items-center justify-between text-[30px] text-fk-muted">
          <span className="font-semibold text-fk-foreground">{p.brand.name}</span>
          <span>{p.note}</span>
        </div>
        <div className="relative flex-1">
          <Series>
            <Series.Sequence durationInFrames={s(SCENES.hello)} name="Hello">
              <Scene seconds={SCENES.hello}>
                <Eyebrow>Hi {first},</Eyebrow>
                <KineticHeadline
                  text={`Your ${p.brand.year} with ${p.brand.name}`}
                  emphasis={[String(p.brand.year)]}
                  emphasisColor="primary"
                  effect="slam"
                  durationInFrames={s(1.2)}
                  delayInFrames={s(0.3)}
                  className="text-[120px] leading-[1.02] font-black tracking-tight"
                />
              </Scene>
            </Series.Sequence>
            <Series.Sequence durationInFrames={s(SCENES.visits)} name="Visits">
              <Scene seconds={SCENES.visits}>
                <Eyebrow>You came in</Eyebrow>
                <AnimatedCounter
                  from={0}
                  to={c.visits}
                  align="start"
                  durationInFrames={s(1.6)}
                  delayInFrames={s(0.3)}
                  className="text-[280px] leading-none font-black tracking-tight"
                />
                <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.6)}>
                  <p className="m-0 text-[56px] leading-tight font-semibold">
                    times. About once every {visitEvery(c.visits)} days.
                  </p>
                </Enter>
              </Scene>
            </Series.Sequence>
            <Series.Sequence durationInFrames={s(SCENES.drink)} name="Drink">
              <Scene seconds={SCENES.drink}>
                <Eyebrow>Your usual</Eyebrow>
                <Enter effect="pop" durationInFrames={s(0.6)} delayInFrames={s(0.2)}>
                  <Cup className="h-[260px] w-[260px]" />
                </Enter>
                <KineticHeadline
                  text={c.favorite_drink}
                  effect="mask"
                  durationInFrames={s(0.9)}
                  delayInFrames={s(0.5)}
                  className="text-[110px] leading-[1.02] font-black tracking-tight"
                />
              </Scene>
            </Series.Sequence>
            <Series.Sequence durationInFrames={s(SCENES.month)} name="Top month">
              <Scene seconds={SCENES.month}>
                <Eyebrow>Your busiest month</Eyebrow>
                <KineticHeadline
                  text={c.top_month}
                  effect="mask"
                  durationInFrames={s(0.9)}
                  delayInFrames={s(0.2)}
                  className="text-[130px] leading-none font-black tracking-tight"
                />
                <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.7)}>
                  <div className="grid grid-cols-12 gap-[12px]" aria-hidden="true">
                    {MONTHS.map((m, i) => (
                      <div key={m} className="flex flex-col items-center justify-end gap-2">
                        <div
                          className={`w-full rounded-full ${i === top ? "h-[120px] bg-fk-primary" : "h-[44px] bg-fk-border"}`}
                        />
                        <span
                          className={`text-[26px] ${i === top ? "font-bold text-fk-primary" : "text-fk-muted"}`}
                        >
                          {m[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </Enter>
              </Scene>
            </Series.Sequence>
            <Series.Sequence durationInFrames={s(SCENES.points)} name="Points">
              <Scene seconds={SCENES.points + 1}>
                <Eyebrow>You earned</Eyebrow>
                <div className="flex items-baseline gap-6">
                  <AnimatedCounter
                    from={0}
                    to={c.total_points}
                    durationInFrames={s(1.4)}
                    delayInFrames={s(0.3)}
                    className="text-[200px] leading-none font-black tracking-tight"
                  />
                  <span className="text-[56px] font-semibold text-fk-muted">points</span>
                </div>
                <Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.6)}>
                  <p className="m-0 text-[60px] leading-tight font-bold">
                    Thanks for a great year, {first}. See you in {p.brand.year + 1}.
                  </p>
                </Enter>
              </Scene>
            </Series.Sequence>
          </Series>
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<YearInReviewBatchProps> = ({
  props,
}) => ({
  durationInFrames: Math.round(SECONDS * FPS),
  props: yearInReviewBatchSchema.parse(props),
});

export const example: ExampleModule<YearInReviewBatchProps> = {
  component: YearInReviewBatch,
  schema: yearInReviewBatchSchema,
  props: props as YearInReviewBatchProps,
  calculateMetadata,
};
