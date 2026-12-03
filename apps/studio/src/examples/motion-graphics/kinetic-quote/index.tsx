// Kinetic quote: a public-domain quote set line by line as kinetic type, each line landing while
// it is spoken (the transcript's word timings), with running captions and a closing card.
// Vertical 1080×1920 and landscape 1920×1080, 30 fps; the length follows the transcript.
import { toCaptionWords } from "@framekit/kit/core";
import { Captions, HighlightSweep, KineticHeadline, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import { loadFont } from "@remotion/google-fonts/Fraunces";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { beatsOf, kineticQuoteSchema, type Beat, type KineticQuoteProps } from "./schema";

const { fontFamily: serif } = loadFont("normal", { weights: ["600"], subsets: ["latin"] });

const FPS = 30;
const toFrames = (ms: number) => Math.round((ms / 1000) * FPS);

/** When the closing card starts: right after the last line. */
const closingStartMs = (p: KineticQuoteProps) => beatsOf(p).at(-1)!.toMs;

function useVertical() {
  const { width, height } = useVideoConfig();
  return height > width;
}

function Backdrop() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame / durationInFrames;
  return (
    <AbsoluteFill
      aria-hidden="true"
      className="bg-fk-background"
      style={{
        background: [
          `radial-gradient(55% 40% at ${30 + t * 25}% ${25 + t * 10}%, color-mix(in srgb, var(--fk-primary) 18%, transparent), transparent 70%)`,
          `radial-gradient(45% 35% at ${75 - t * 20}% ${80 - t * 12}%, color-mix(in srgb, var(--fk-accent) 14%, transparent), transparent 70%)`,
        ].join(", "),
      }}
    />
  );
}

/** One line of the quote. Frame 0 is when it appears; its words land while they are spoken. */
function Line({ beat }: { beat: Beat }) {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const length = toFrames(beat.toMs - beat.fromMs);
  const fadeOut = interpolate(frame, [length - 8, length], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      className={vertical ? "justify-center px-[90px]" : "justify-center px-[200px]"}
      style={{ opacity: fadeOut, fontFamily: serif }}
    >
      <KineticHeadline
        text={beat.text}
        emphasis={beat.emphasis}
        effect="mask"
        emphasisColor="accent"
        durationInFrames={Math.max(1, toFrames(beat.speechMs[1] - beat.speechMs[0]))}
        delayInFrames={toFrames(beat.speechMs[0] - beat.fromMs)}
        className={
          vertical
            ? "text-[104px] leading-[1.08] tracking-tight"
            : "max-w-[1400px] text-[96px] leading-[1.08] tracking-tight"
        }
      />
    </AbsoluteFill>
  );
}

function Closing({ p }: { p: KineticQuoteProps }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const cite = interpolate(frame, [s(1.2), s(1.8)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      className={`justify-center gap-[48px] ${vertical ? "px-[90px]" : "px-[200px]"}`}
      style={{ fontFamily: serif }}
    >
      <HighlightSweep
        text={`“${p.closing.text}”`}
        highlight={p.closing.highlight}
        color="accent"
        durationInFrames={s(1.4)}
        delayInFrames={s(0.3)}
        as="blockquote"
        className={`m-0 leading-[1.15] tracking-tight ${vertical ? "text-[96px]" : "text-[104px]"}`}
      />
      <p
        className={`m-0 font-fk-sans text-fk-muted ${vertical ? "text-[40px]" : "text-[36px]"}`}
        style={{ opacity: cite, transform: `translateY(${(1 - cite) * 16}px)` }}
      >
        — {p.author}, <cite>{p.source}</cite>
      </p>
    </AbsoluteFill>
  );
}

export function KineticQuote(p: KineticQuoteProps) {
  const vertical = useVertical();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, accent: p.accent ?? preset.colors.accent },
  };
  const beats = beatsOf(p);
  const closingFrom = toFrames(closingStartMs(p));
  return (
    <ThemeProvider theme={theme} className="relative h-full w-full overflow-hidden">
      <Backdrop />
      {/* Who said it, on screen the whole time: the quote is always attributed. */}
      <div
        className={`absolute inset-x-0 text-center font-semibold tracking-[0.14em] text-fk-muted uppercase ${
          vertical ? "top-[200px] text-[30px]" : "top-[90px] text-[26px]"
        }`}
      >
        {p.author} · {p.source}
      </div>
      {beats.map((b, i) => (
        <Sequence
          key={i}
          from={toFrames(b.fromMs)}
          durationInFrames={Math.max(1, toFrames(b.toMs) - toFrames(b.fromMs))}
          name={b.text}
        >
          <Line beat={b} />
        </Sequence>
      ))}
      {/* Running captions of the narration, the spoken word highlighted. */}
      <Sequence durationInFrames={closingFrom} name="Captions">
        <AbsoluteFill
          className={`items-center justify-end ${vertical ? "px-[90px] pb-[420px]" : "pb-[110px]"}`}
        >
          <Captions
            words={toCaptionWords(p.transcript)}
            activeStyle="color"
            activeColor="accent"
            upcoming="dim"
            maxCharsPerLine={vertical ? 30 : 52}
            maxLines={vertical ? 2 : 1}
            className={vertical ? "text-[40px]" : "text-[34px]"}
          />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={closingFrom} name="Closing">
        <Closing p={p} />
      </Sequence>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<KineticQuoteProps> = ({ props }) => {
  const p = kineticQuoteSchema.parse(props);
  return {
    durationInFrames: toFrames(closingStartMs(p) + p.closingSeconds * 1000),
    props: p,
  };
};

export const example: ExampleModule<KineticQuoteProps> = {
  component: KineticQuote,
  schema: kineticQuoteSchema,
  props: props as KineticQuoteProps,
  calculateMetadata,
};
