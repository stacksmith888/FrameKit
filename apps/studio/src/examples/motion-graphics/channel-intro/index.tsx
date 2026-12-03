// Channel intro: a kinetic opener over an editor-like backdrop, a circular wipe, then the
// channel's logo, name and tagline. 6.5 seconds at 30 fps, 1920×1080.
import { KineticHeadline, LogoReveal, useSeconds, WipeTransition } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import { loadFont } from "@remotion/google-fonts/SpaceGrotesk";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { channelIntroSchema, type ChannelIntroProps } from "./schema";

const { fontFamily: display } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

export const SECONDS = 6.5;

// Faint "code" lines for the backdrop: fixed widths, so every render is identical.
const CODE_LINES = [42, 68, 30, 55, 0, 74, 46, 62, 24, 0, 58, 36, 70, 28, 50];

function EditorBackdrop() {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // A slow push-in over the whole intro.
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  return (
    <AbsoluteFill className="bg-fk-background" style={{ transform: `scale(${zoom})` }}>
      <AbsoluteFill
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(var(--fk-border) 1px, transparent 1px), linear-gradient(90deg, var(--fk-border) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          opacity: 0.35,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute top-[150px] left-[140px] flex flex-col gap-[26px]"
      >
        {CODE_LINES.map((w, i) => (
          <div key={i} className="flex items-center gap-[18px]">
            <span className="w-[40px] text-right font-mono text-[20px] text-fk-muted opacity-40">
              {i + 1}
            </span>
            <span
              className="h-[14px] rounded-full bg-fk-muted opacity-20"
              style={{ width: w * 6, marginLeft: (i % 3) * 36 }}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
}

function Opener({ headline, emphasis }: Pick<ChannelIntroProps, "headline" | "emphasis">) {
  const s = useSeconds();
  return (
    <AbsoluteFill>
      <EditorBackdrop />
      <AbsoluteFill className="items-start justify-center pl-[300px]">
        <KineticHeadline
          text={headline}
          emphasis={emphasis}
          effect="slam"
          durationInFrames={s(1.6)}
          delayInFrames={s(0.2)}
          className="text-[150px] leading-[1.02] font-bold tracking-tight"
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

/** The channel's mark: a terminal prompt on a rounded square, drawn in the brand color. */
function BuildLogMark() {
  return (
    <svg viewBox="0 0 120 120" className="h-[3.6em] w-[3.6em]" aria-hidden="true">
      <rect x="4" y="4" width="112" height="112" rx="28" fill="var(--fk-primary)" />
      <path
        d="M34 44 L54 60 L34 76"
        fill="none"
        stroke="var(--fk-primary-foreground)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="62" y="72" width="26" height="9" rx="4.5" fill="var(--fk-primary-foreground)" />
    </svg>
  );
}

function Brand({ channelName, tagline }: Pick<ChannelIntroProps, "channelName" | "tagline">) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [s(3), s(SECONDS)], [0.9, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill className="items-center justify-center bg-fk-background">
      <AbsoluteFill
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(45% 55% at 50% 50%, color-mix(in srgb, var(--fk-primary) 30%, transparent), transparent 70%)",
          transform: `scale(${glow})`,
        }}
      />
      <LogoReveal
        name={channelName}
        tagline={tagline}
        durationInFrames={s(1.8)}
        delayInFrames={s(3.1)}
        className="relative text-[64px]"
      >
        <BuildLogMark />
      </LogoReveal>
    </AbsoluteFill>
  );
}

export function ChannelIntro({ theme, accent, ...p }: ChannelIntroProps) {
  const s = useSeconds();
  const preset = presets[theme];
  // The theme, with the brand color as primary and the display font for all text.
  const resolved = {
    ...preset,
    colors: { ...preset.colors, primary: accent ?? preset.colors.primary },
    fonts: { ...preset.fonts, sans: `"${display}", ${preset.fonts.sans}` },
  };
  return (
    <ThemeProvider theme={resolved} className="h-full w-full">
      <WipeTransition
        from={<Opener headline={p.headline} emphasis={p.emphasis} />}
        to={<Brand channelName={p.channelName} tagline={p.tagline} />}
        shape="circle"
        durationInFrames={s(0.8)}
        delayInFrames={s(2.9)}
        className="h-full w-full text-[16px]"
      />
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<ChannelIntroProps> = ({ props }) => ({
  durationInFrames: Math.round(SECONDS * 30),
  props: channelIntroSchema.parse(props),
});

export const example: ExampleModule<ChannelIntroProps> = {
  component: ChannelIntro,
  schema: channelIntroSchema,
  props: props as ChannelIntroProps,
  calculateMetadata,
};
