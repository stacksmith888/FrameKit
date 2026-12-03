// Mobile app preview: a vertical promo for a fictional habit tracker, Dewdrop. Habits tick off
// on the phone, the camera moves in on the streak, then the week's chart, with captions of the
// voice-over. 1080×1920, 30 fps, 20 seconds; kept inside the safe area of Reels, Shorts and
// TikTok. The voice-over itself isn't included (no audio ships).
import { toCaptionWords } from "@framekit/kit/core";
import {
  CameraZoom,
  Captions,
  Enter,
  KineticHeadline,
  PhoneFrame,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { mobileAppSchema, SECONDS, TIMES, type MobileAppProps } from "./schema";
import { TodayScreen, WeekScreen } from "./Screens";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The stage the camera moves over: the phone, centered. Regions are fractions of it. */
const STAGE = { width: 900, height: 860, phone: 400 };
const STREAK_REGION = { x: 0.26, y: 0.12, width: 0.48, height: 0.22 };

function Phone({ p }: { p: MobileAppProps }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const checks = p.habits.map((_, i) =>
    interpolate(
      frame,
      [s(TIMES.firstTick + i * TIMES.tickEvery), s(TIMES.firstTick + i * TIMES.tickEvery + 0.4)],
      [0, 1],
      clamp,
    ),
  );
  // The streak goes up by one when the last habit of the day is ticked.
  const lastTick = TIMES.firstTick + (p.habits.length - 1) * TIMES.tickEvery + 0.4;
  const streak = frame >= s(lastTick) ? p.streakDays : p.streakDays - 1;
  const week = interpolate(frame, [s(TIMES.week), s(TIMES.week + 0.4)], [0, 1], clamp);
  return (
    <PhoneFrame width={STAGE.phone} enter="rise" durationInFrames={s(0.9)} delayInFrames={s(0.2)}>
      <TodayScreen p={p} checks={checks} streak={streak} />
      <div style={{ opacity: week }}>
        <WeekScreen p={p} delayInFrames={s(TIMES.week + 0.3)} />
      </div>
    </PhoneFrame>
  );
}

function Headline({ text, seconds }: { text: string; seconds: number }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const out = interpolate(frame, [s(seconds) - 8, s(seconds)], [1, 0], clamp);
  return (
    <div style={{ opacity: out }}>
      <KineticHeadline
        text={text}
        effect="mask"
        durationInFrames={s(0.8)}
        className="text-center text-[84px] leading-[1.05] font-semibold tracking-tight"
      />
    </div>
  );
}

export function MobileAppPreview(p: MobileAppProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const [zoomFrom, zoomTo] = TIMES.zoom;
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(60% 40% at 50% 55%, color-mix(in srgb, var(--fk-primary) 16%, transparent), transparent 70%)",
        }}
      />
      {/* Safe area: 250 px at the top, 420 px at the bottom, 90 px at the sides. */}
      <AbsoluteFill className="items-center px-[90px] pt-[250px] pb-[420px]">
        <div className="relative h-[180px] w-full">
          {p.headlines.map((h, i) => {
            const until = p.headlines[i + 1]?.from ?? SECONDS;
            return (
              <Sequence
                key={i}
                from={s(h.from)}
                durationInFrames={s(until - h.from)}
                name={h.text}
                layout="none"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <Headline text={h.text} seconds={until - h.from} />
                </div>
              </Sequence>
            );
          })}
        </div>
        <CameraZoom
          regions={[{ ...STREAK_REGION, label: "Streak", hold: 2 }]}
          maxZoom={2}
          durationInFrames={s(zoomTo - zoomFrom)}
          delayInFrames={s(zoomFrom)}
          aspectRatio={`${STAGE.width} / ${STAGE.height}`}
          className="w-[900px]"
        >
          <div className="flex h-full w-full items-center justify-center">
            <Phone p={p} />
          </div>
        </CameraZoom>
        <Enter effect="fade" durationInFrames={s(0.6)} delayInFrames={s(1)}>
          <p className="m-0 text-center text-[28px] text-fk-muted">
            {p.app.name} · {p.app.availability}
          </p>
        </Enter>
      </AbsoluteFill>
      <AbsoluteFill className="items-center justify-end px-[90px] pb-[420px]">
        <Captions
          words={toCaptionWords(p.narration)}
          activeStyle="pill"
          activeColor="primary"
          maxCharsPerLine={26}
          maxLines={2}
          className="text-center text-[46px] font-semibold"
        />
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<MobileAppProps> = ({ props }) => ({
  durationInFrames: SECONDS * FPS,
  props: mobileAppSchema.parse(props),
});

export const example: ExampleModule<MobileAppProps> = {
  component: MobileAppPreview,
  schema: mobileAppSchema,
  props: props as MobileAppProps,
  calculateMetadata,
};
