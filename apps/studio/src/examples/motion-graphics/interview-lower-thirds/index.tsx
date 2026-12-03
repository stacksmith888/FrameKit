// Interview lower thirds: each speaker's name title appears in turn, at the times in the props,
// over interview footage (yours, or a drawn placeholder set). 1920×1080, 30 fps.
import { Enter, LowerThird, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { interviewLowerThirdsSchema, type InterviewLowerThirdsProps } from "./schema";

const FPS = 30;
const EXIT_SECONDS = 0.45;
/** The placeholder cuts to the next speaker's angle this long before their title. */
const CUT_LEAD_SECONDS = 0.6;

/** URLs and absolute paths pass through; anything else is a file in public/. */
const asset = (src: string) => (/^(https?:|data:|blob:|\/)/.test(src) ? src : staticFile(src));

// Out-of-focus lights in the placeholder set: [x %, y %, size px], fixed so renders match.
const BOKEH: Array<[number, number, number]> = [
  [8, 18, 140],
  [22, 34, 90],
  [37, 12, 120],
  [55, 26, 70],
  [71, 14, 150],
  [86, 30, 100],
  [93, 8, 80],
];

/** A drawn stand-in for a camera angle: lit wall, soft lights, a figure at one third. */
function PlaceholderShot({ index, figure }: { index: number; figure: "left" | "right" }) {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 8 * FPS], [1.02, 1.07], { extrapolateRight: "clamp" });
  const mix = [10, 18, 14][index % 3];
  return (
    <AbsoluteFill aria-hidden="true" style={{ transform: `scale(${drift})` }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, color-mix(in srgb, var(--fk-primary) ${mix}%, var(--fk-surface)) 0%, var(--fk-background) 75%)`,
        }}
      />
      {BOKEH.map(([x, y, size], i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${(x + index * 17) % 100}%`,
            top: `${y}%`,
            width: size,
            height: size,
            background:
              i % 2 ? "color-mix(in srgb, var(--fk-accent) 35%, transparent)" : "var(--fk-border)",
            filter: "blur(18px)",
            opacity: 0.55,
            transform: `translateX(${frame * 0.15 * (i % 2 ? 1 : -1)}px)`,
          }}
        />
      ))}
      <svg
        viewBox="0 0 600 700"
        className="absolute bottom-0 h-[78%]"
        style={figure === "left" ? { left: "16%" } : { right: "16%" }}
      >
        <ellipse
          cx="300"
          cy="210"
          rx="118"
          ry="138"
          fill="color-mix(in srgb, var(--fk-foreground) 16%, var(--fk-background))"
        />
        <path
          d="M40 700 C 60 470 170 400 300 400 C 430 400 540 470 560 700 Z"
          fill="color-mix(in srgb, var(--fk-foreground) 12%, var(--fk-background))"
        />
      </svg>
      <AbsoluteFill
        style={{ background: "linear-gradient(0deg, rgb(0 0 0 / 0.45) 0%, transparent 40%)" }}
      />
    </AbsoluteFill>
  );
}

/** A speaker's name title: LowerThird's own entrance, then a short slide out at the end. */
function Title({
  speaker,
  frames,
}: {
  speaker: InterviewLowerThirdsProps["speakers"][number];
  frames: number;
}) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const out = interpolate(frame, [frames - s(EXIT_SECONDS), frames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      className={`justify-end pb-[130px] ${speaker.side === "left" ? "items-start pl-[140px]" : "items-end pr-[140px]"}`}
      style={{ opacity: 1 - out, transform: `translateY(${out * 28}px)` }}
    >
      <LowerThird
        name={speaker.name}
        role={speaker.role}
        align={speaker.side}
        durationInFrames={s(1.2)}
        className="text-[42px]"
      />
    </AbsoluteFill>
  );
}

export function InterviewLowerThirds(p: InterviewLowerThirdsProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const total = s(p.durationSeconds);
  // Placeholder camera angles: one per speaker, cutting just before their title.
  const cuts = p.speakers.map((sp, i) =>
    i === 0 ? 0 : s(Math.max(0, sp.fromSeconds - CUT_LEAD_SECONDS)),
  );
  return (
    <ThemeProvider theme={theme} className="relative h-full w-full overflow-hidden">
      {p.footage ? (
        <OffthreadVideo
          src={asset(p.footage)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        p.speakers.map((sp, i) => (
          <Sequence
            key={sp.name}
            from={cuts[i]}
            durationInFrames={(cuts[i + 1] ?? total) - cuts[i]!}
            name={`Shot: ${sp.name}`}
          >
            <PlaceholderShot index={i} figure={sp.side === "left" ? "right" : "left"} />
          </Sequence>
        ))
      )}
      {/* The show and episode, top left, for the whole video. */}
      <div className="absolute top-[90px] left-[140px] text-[32px]">
        <Enter effect="rise" durationInFrames={s(0.8)} delayInFrames={s(0.3)}>
          <div className="flex items-center gap-[0.6em] rounded-full bg-fk-surface/80 px-[0.9em] py-[0.4em]">
            <span className="h-[0.6em] w-[0.6em] rounded-full bg-fk-primary" />
            <span className="font-semibold">{p.show.name}</span>
            <span className="text-fk-muted">{p.show.episode}</span>
          </div>
        </Enter>
      </div>
      {p.speakers.map((sp) => {
        const frames = s(sp.toSeconds) - s(sp.fromSeconds);
        return (
          <Sequence key={sp.name} from={s(sp.fromSeconds)} durationInFrames={frames} name={sp.name}>
            <Title speaker={sp} frames={frames} />
          </Sequence>
        );
      })}
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<InterviewLowerThirdsProps> = ({
  props,
}) => {
  const p = interviewLowerThirdsSchema.parse(props);
  return { durationInFrames: Math.round(p.durationSeconds * FPS), props: p };
};

export const example: ExampleModule<InterviewLowerThirdsProps> = {
  component: InterviewLowerThirds,
  schema: interviewLowerThirdsSchema,
  props: props as InterviewLowerThirdsProps,
  calculateMetadata,
};
