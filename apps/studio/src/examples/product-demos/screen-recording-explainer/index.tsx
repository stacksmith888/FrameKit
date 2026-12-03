// Screen-recording explainer: a product tour made from a screen recording (recording.mp4 in this
// folder). The camera zooms into the parts that matter while it plays, then its last frame is
// dimmed and lit up area by area, with captions of the voice-over throughout.
// 1920×1080, 30 fps, 30 seconds. The voice-over itself isn't included (no audio ships).
import { toCaptionWords } from "@framekit/kit/core";
import {
  Captions,
  CameraZoom,
  Enter,
  KineticHeadline,
  SpotlightMask,
  TitleCard,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, Series, staticFile } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { RECORDING, RecordingSource } from "./RecordingSource";
import { SCENES, SECONDS, screenRecordingSchema, type ScreenRecordingProps } from "./schema";

const FPS = 30;
/**
 * Where the recording is served from while rendering: the FrameKit studio copies this folder's
 * data files there. In your own project, put the video in public/ and use staticFile(recording).
 */
const DATA_DIR = "example-data/screen-recording-explainer";

/** The recording in a window-like frame, 16:10. */
function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-fk-border shadow-2xl">
      {children}
    </div>
  );
}

function Recording({ p }: { p: ScreenRecordingProps }) {
  return (
    <OffthreadVideo
      src={staticFile(`${DATA_DIR}/${p.recording}`)}
      muted
      className="h-full w-full object-cover"
    />
  );
}

export function ScreenRecordingExplainer(p: ScreenRecordingProps) {
  const s = useSeconds();
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const captionsUntil = SCENES.title + SCENES.zoom + SCENES.spotlight;
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <Series>
        <Series.Sequence durationInFrames={SCENES.title * FPS} name="Title">
          <AbsoluteFill className="items-center justify-center">
            <TitleCard
              eyebrow={p.eyebrow}
              title={`${p.product}: ${p.title}`}
              durationInFrames={s(1.2)}
              className="text-[64px]"
            />
          </AbsoluteFill>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.zoom * FPS} name="Zoom">
          <AbsoluteFill className="items-center pt-[90px]">
            <Enter effect="zoom" durationInFrames={s(0.6)} className="w-[1300px]">
              <Screen>
                <CameraZoom
                  regions={p.zoom}
                  durationInFrames={s(SCENES.zoom)}
                  aspectRatio="16 / 10"
                  className="w-full"
                >
                  <Recording p={p} />
                </CameraZoom>
              </Screen>
            </Enter>
          </AbsoluteFill>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.spotlight * FPS} name="Spotlights">
          <AbsoluteFill className="items-center pt-[90px]">
            <Screen>
              <SpotlightMask
                spots={p.spotlights}
                durationInFrames={s(SCENES.spotlight)}
                aspectRatio="16 / 10"
                className="w-[1300px] text-[30px]"
              >
                {/* The recording's last frame, held. */}
                <Freeze frame={RECORDING.seconds * FPS - 1}>
                  <Recording p={p} />
                </Freeze>
              </SpotlightMask>
            </Screen>
          </AbsoluteFill>
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.outro * FPS} name="Outro">
          <AbsoluteFill className="items-center justify-center gap-[40px]">
            <KineticHeadline
              text={p.outro.headline}
              effect="mask"
              durationInFrames={s(0.9)}
              delayInFrames={s(0.1)}
              className="text-[96px] font-semibold tracking-tight"
            />
            <Enter effect="rise" durationInFrames={s(0.5)} delayInFrames={s(0.6)}>
              <p className="m-0 text-[44px] font-semibold text-fk-primary">{p.outro.url}</p>
            </Enter>
          </AbsoluteFill>
        </Series.Sequence>
      </Series>
      <div className="absolute top-[24px] right-[40px] flex items-center gap-3 rounded-full border border-fk-border bg-fk-surface px-5 py-2 text-[24px] font-medium text-fk-muted">
        <span className="h-3 w-3 rounded-full bg-fk-primary" aria-hidden="true" />
        {p.dataNote}
      </div>
      {/* Captions of the voice-over; its word times are from the start of the video. */}
      <Sequence durationInFrames={captionsUntil * FPS} name="Captions">
        <AbsoluteFill className="items-center justify-end pb-[44px]">
          <Captions
            words={toCaptionWords(p.narration)}
            activeStyle="color"
            activeColor="primary"
            maxCharsPerLine={60}
            maxLines={1}
            className="text-[40px]"
          />
        </AbsoluteFill>
      </Sequence>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<ScreenRecordingProps> = ({ props }) => ({
  durationInFrames: SECONDS * FPS,
  props: screenRecordingSchema.parse(props),
});

export const example: ExampleModule<ScreenRecordingProps> = {
  component: ScreenRecordingExplainer,
  schema: screenRecordingSchema,
  props: props as ScreenRecordingProps,
  calculateMetadata,
  sources: [{ name: "recording", component: RecordingSource, ...RECORDING }],
};
