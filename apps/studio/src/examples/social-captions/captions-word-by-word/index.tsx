// Word-by-word captions: a vertical clip where the spoken word is highlighted in a pill as the
// transcript plays (Whisper-style word timestamps in props.json), over a slowly drifting
// gradient. 1080×1920, 30 fps; the length follows the transcript. No audio ships: add yours
// with <Audio> and keep the word times from its transcript.
import { toCaptionWords } from "@framekit/kit/core";
import { Captions, Enter, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { secondsFor, wordByWordSchema, type WordByWordProps } from "./schema";

const FPS = 30;

/** Three soft color fields drifting slowly; one full cycle every 12 seconds. */
function GradientBackdrop({ colors }: { colors: readonly [string, string, string] }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = ((frame / fps) * Math.PI * 2) / 12;
  const at = (phase: number, rx: number, ry: number) =>
    `${50 + Math.cos(a + phase) * rx}% ${50 + Math.sin(a + phase) * ry}%`;
  return (
    <AbsoluteFill
      aria-hidden="true"
      style={{
        background: [
          `radial-gradient(60% 45% at ${at(0, 30, 25)}, ${colors[0]}, transparent 70%)`,
          `radial-gradient(55% 40% at ${at(2.1, 28, 30)}, ${colors[1]}, transparent 70%)`,
          `radial-gradient(60% 45% at ${at(4.2, 25, 28)}, ${colors[2]}, transparent 70%)`,
          "#0b0b14",
        ].join(", "),
      }}
    />
  );
}

export function WordByWordCaptions(p: WordByWordProps) {
  const s = useSeconds();
  const theme = {
    ...presets[p.theme],
    colors: { ...presets[p.theme].colors, primary: p.accent, primaryForeground: "#0b0b14" },
  };
  return (
    <ThemeProvider theme={theme} className="relative h-full w-full overflow-hidden">
      <GradientBackdrop colors={p.gradient} />
      {/* Safe area for Reels, Shorts and TikTok: 250 px top, 420 px bottom, 90 px sides. */}
      <AbsoluteFill className="items-center px-[90px] pt-[250px] pb-[420px]">
        <Enter
          effect="rise"
          durationInFrames={s(0.6)}
          className="flex flex-col items-center gap-2 text-white"
        >
          <span className="text-[40px] font-semibold">{p.channel}</span>
          {p.note && <span className="text-[26px] opacity-80">{p.note}</span>}
        </Enter>
        <div className="flex flex-1 items-center justify-center">
          <Captions
            words={toCaptionWords(p.transcript)}
            activeStyle="pill"
            activeColor="primary"
            upcoming="dim"
            uppercase
            maxCharsPerLine={14}
            maxLines={3}
            className="text-center text-[96px] leading-[1.15] font-black tracking-tight text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.35)]"
          />
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<WordByWordProps> = ({ props }) => {
  const p = wordByWordSchema.parse(props);
  return { durationInFrames: Math.round(secondsFor(p) * FPS), props: p };
};

export const example: ExampleModule<WordByWordProps> = {
  component: WordByWordCaptions,
  schema: wordByWordSchema,
  props: props as WordByWordProps,
  calculateMetadata,
};
