// Character-by-character captions: the same transcript as captions-word-by-word, typed out
// letter by letter as each word is spoken, typewriter style, with a caret, over a drifting
// gradient. 1080×1920, 30 fps; the length follows the transcript. No audio ships.
import { toCaptionWords } from "@framekit/kit/core";
import { Captions, Enter, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { charByCharSchema, secondsFor, type CharByCharProps } from "./schema";

const FPS = 30;
const { fontFamily: mono } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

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
          "#07090f",
        ].join(", "),
      }}
    />
  );
}

export function CharByCharCaptions(p: CharByCharProps) {
  const s = useSeconds();
  const theme = { ...presets[p.theme], colors: { ...presets[p.theme].colors, primary: p.accent } };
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
        <div className="flex w-full flex-1 items-center" style={{ fontFamily: mono }}>
          <Captions
            words={toCaptionWords(p.transcript)}
            mode="char"
            activeStyle="color"
            align="start"
            maxCharsPerLine={18}
            maxLines={4}
            className="w-full text-[76px] text-white"
          />
        </div>
      </AbsoluteFill>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<CharByCharProps> = ({ props }) => {
  const p = charByCharSchema.parse(props);
  return { durationInFrames: Math.round(secondsFor(p) * FPS), props: p };
};

export const example: ExampleModule<CharByCharProps> = {
  component: CharByCharCaptions,
  schema: charByCharSchema,
  props: props as CharByCharProps,
  calculateMetadata,
};
