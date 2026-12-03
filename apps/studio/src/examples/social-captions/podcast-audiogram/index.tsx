// Podcast audiogram: a clip from a fictional podcast for social feeds, with the show's cover, a
// waveform that moves with the audio, the speaker's name and word-by-word captions.
// 1080×1080 and 1080×1920, 30 fps; the length follows the transcript. No audio ships: set
// `audio` to your clip (a file in public/ or a URL) and the waveform follows its real loudness.
import { samplesFromWords, toCaptionWords } from "@framekit/kit/core";
import { AudioWaveform, Captions, Enter, LowerThird, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, staticFile, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { podcastAudiogramSchema, secondsFor, type PodcastAudiogramProps } from "./schema";

const FPS = 30;
/** URLs and absolute paths pass through; anything else is a file in public/. */
const asset = (src: string) => (/^(https?:|data:|blob:|\/)/.test(src) ? src : staticFile(src));

/** The show's cover art, drawn: stacked blocks and its initials. */
function Cover({ show, size }: { show: string; size: number }) {
  const initials = show
    .replace(/^the\s+/i, "")
    .split(/\s+/)
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("");
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="shrink-0 rounded-[28px] shadow-xl"
      aria-hidden="true"
    >
      <rect width="100" height="100" fill="var(--fk-primary)" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={10 + i * 6}
          y={62 - i * 13}
          width={52 - i * 6}
          height="11"
          rx="2"
          fill="var(--fk-primary-foreground)"
          opacity={0.18 + i * 0.12}
        />
      ))}
      <text
        x="88"
        y="88"
        textAnchor="end"
        fontSize="26"
        fontWeight="800"
        fill="var(--fk-primary-foreground)"
        fontFamily="var(--fk-font-sans)"
      >
        {initials}
      </text>
    </svg>
  );
}

export function PodcastAudiogram(p: PodcastAudiogramProps) {
  const s = useSeconds();
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  // Without an audio file, a stand-in waveform from the word timings (a second of silence after).
  const samples = useMemo(
    () => samplesFromWords(toCaptionWords(p.transcript), 30, 1000),
    [p.transcript],
  );
  const wave = p.audio ? { src: asset(p.audio) } : { samples, samplesPerSecond: 30 };
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      {p.audio && <Audio src={asset(p.audio)} />}
      <AbsoluteFill
        className={`gap-[48px] ${vertical ? "px-[90px] pt-[250px] pb-[420px]" : "p-[80px]"}`}
      >
        <Enter effect="rise" durationInFrames={s(0.6)} className="flex items-center gap-[36px]">
          <Cover show={p.show} size={vertical ? 240 : 200} />
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-[30px] font-semibold tracking-[0.1em] text-fk-primary uppercase">
              {p.show}
            </span>
            <span className={`leading-tight font-bold ${vertical ? "text-[52px]" : "text-[46px]"}`}>
              {p.episode}
            </span>
          </div>
        </Enter>
        <div className="flex flex-1 items-center">
          <AudioWaveform
            {...wave}
            bars={vertical ? 40 : 48}
            height={vertical ? "220px" : "170px"}
            className="w-full"
          />
        </div>
        <div className={`flex items-center justify-center ${vertical ? "h-[300px]" : "h-[150px]"}`}>
          <Captions
            words={toCaptionWords(p.transcript)}
            activeStyle="pill"
            maxCharsPerLine={vertical ? 20 : 30}
            maxLines={vertical ? 3 : 2}
            className={`text-center font-semibold ${vertical ? "text-[60px]" : "text-[52px]"}`}
          />
        </div>
        <LowerThird
          name={p.speaker.name}
          role={p.speaker.role}
          durationInFrames={s(1)}
          delayInFrames={s(0.4)}
          className="text-[34px]"
        />
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<PodcastAudiogramProps> = ({ props }) => {
  const p = podcastAudiogramSchema.parse(props);
  return { durationInFrames: Math.round(secondsFor(p) * FPS), props: p };
};

export const example: ExampleModule<PodcastAudiogramProps> = {
  component: PodcastAudiogram,
  schema: podcastAudiogramSchema,
  props: props as PodcastAudiogramProps,
  calculateMetadata,
};
