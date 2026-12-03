// SaaS launch: a launch video for a fictional notes app, Notely. A hook line, then the app in a
// browser window: the cursor clicks the search, types, opens the result. Then the features and
// the logo with the call to action. 1920×1080 and 1080×1080, 30 fps, 32.5 seconds.
import { cursorTimeline, type CursorWaypoint } from "@framekit/kit/core";
import {
  AnimatedCursor,
  BrowserFrame,
  Enter,
  KineticHeadline,
  LogoReveal,
  StaggerList,
  TypingInput,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, interpolate, Series, useCurrentFrame, useVideoConfig } from "remotion";
import type { ExampleModule } from "../../types";
import { NotelyApp, NotelyMark, TARGETS } from "./NotelyApp";
import props from "./props.json";
import { matchingNotes, saasLaunchSchema, SCENES, SECONDS, type SaasLaunchProps } from "./schema";

const FPS = 30;

function useSquare() {
  const { width, height } = useVideoConfig();
  return width === height;
}

/** Fades a scene out over its last few frames. */
function useFadeOut(seconds: number) {
  const frame = useCurrentFrame();
  const end = Math.round(seconds * FPS);
  return interpolate(frame, [end - 8, end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function Hook({ p }: { p: SaasLaunchProps }) {
  const s = useSeconds();
  const square = useSquare();
  return (
    <AbsoluteFill
      className="items-center justify-center px-[120px]"
      style={{ opacity: useFadeOut(SCENES.hook) }}
    >
      <KineticHeadline
        text={p.hook}
        emphasis={p.hookEmphasis}
        emphasisColor="primary"
        effect="slam"
        durationInFrames={s(1.4)}
        delayInFrames={s(0.3)}
        className={`text-center leading-[1.05] font-semibold tracking-tight ${square ? "text-[104px]" : "text-[120px]"}`}
      />
    </AbsoluteFill>
  );
}

/** The cursor's path over the page (percent), with time to type between the two clicks. */
const CURSOR: CursorWaypoint[] = [
  { x: 74, y: 82 },
  { ...TARGETS.search, click: true, pause: 3.2 },
  { ...TARGETS.firstResult, click: true, pause: 0.5 },
];
const CURSOR_START = 1.4;
const CURSOR_SECONDS = 5.6;

/** When each click happens, in seconds from the start of the demo scene. */
function clickTimes() {
  const { events, total } = cursorTimeline(CURSOR);
  return events
    .filter((e) => e.kind === "click")
    .map((e) => CURSOR_START + (e.start / total) * CURSOR_SECONDS);
}

function Demo({ p }: { p: SaasLaunchProps }) {
  const s = useSeconds();
  const frame = useCurrentFrame();
  const square = useSquare();
  const [clickSearch, clickResult] = clickTimes() as [number, number];
  // TypingInput focuses its field 10–20% into its time and types from 18% to 95%: line the
  // focus up with the first click and finish typing just before the second.
  const typeSeconds = (clickResult - 0.6 - clickSearch) / 0.8;
  const typeStart = clickSearch - 0.15 * typeSeconds;
  const typed = frame >= s(typeStart + typeSeconds * 0.95 + 0.15);
  const matches = matchingNotes(p);
  const list = typed ? matches : p.notes;
  const opened = frame >= s(clickResult + 0.15);
  const openOpacity = interpolate(frame, [s(clickResult + 0.15), s(clickResult + 0.6)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      className={`items-center justify-center ${square ? "gap-[40px] px-[70px]" : "gap-[48px] px-[160px]"}`}
      style={{ opacity: useFadeOut(SCENES.demo) }}
    >
      <Enter effect="rise" durationInFrames={s(0.6)}>
        <h2
          className={`m-0 text-center font-semibold tracking-tight ${square ? "text-[64px]" : "text-[72px]"}`}
        >
          Meet <span className="text-fk-primary">{p.brand.name}</span>.
        </h2>
      </Enter>
      <BrowserFrame
        url={p.brand.url}
        enter="rise"
        durationInFrames={s(1)}
        delayInFrames={s(0.3)}
        className={square ? "w-[940px] text-[19px]" : "w-[1180px] text-[22px]"}
      >
        <NotelyApp
          name={p.brand.name}
          notes={list}
          selected={opened ? 0 : null}
          openNote={opened ? { note: matches[0]!, opacity: openOpacity } : null}
          search={
            <TypingInput
              text={p.searchQuery}
              placeholder="Search notes"
              icon="search"
              durationInFrames={s(typeSeconds)}
              delayInFrames={s(typeStart)}
              className="text-[0.95em]"
            />
          }
        />
        <AnimatedCursor
          waypoints={CURSOR}
          size={square ? 30 : 36}
          durationInFrames={s(CURSOR_SECONDS)}
          delayInFrames={s(CURSOR_START)}
        />
      </BrowserFrame>
    </AbsoluteFill>
  );
}

function Features({ p }: { p: SaasLaunchProps }) {
  const s = useSeconds();
  const square = useSquare();
  return (
    <AbsoluteFill
      className={`justify-center ${square ? "gap-[48px] px-[100px]" : "gap-[56px] px-[260px]"}`}
      style={{ opacity: useFadeOut(SCENES.features) }}
    >
      <KineticHeadline
        text={`Why teams switch to ${p.brand.name}`}
        emphasis={[p.brand.name]}
        emphasisColor="primary"
        effect="mask"
        durationInFrames={s(0.9)}
        delayInFrames={s(0.2)}
        className={`leading-[1.05] font-semibold tracking-tight ${square ? "text-[72px]" : "text-[84px]"}`}
      />
      <StaggerList
        items={p.features}
        marker="check"
        gap="0.7em"
        durationInFrames={s(2.6)}
        delayInFrames={s(1)}
        className={`m-0 p-0 ${square ? "text-[44px]" : "text-[52px]"}`}
      />
    </AbsoluteFill>
  );
}

function Outro({ p }: { p: SaasLaunchProps }) {
  const s = useSeconds();
  const square = useSquare();
  return (
    <AbsoluteFill className="items-center justify-center gap-[56px]">
      <LogoReveal
        name={p.brand.name}
        tagline={p.brand.tagline}
        durationInFrames={s(2)}
        delayInFrames={s(0.2)}
        className={square ? "text-[44px]" : "text-[52px]"}
      >
        <NotelyMark className="h-full w-full" />
      </LogoReveal>
      <Enter effect="pop" durationInFrames={s(0.6)} delayInFrames={s(2.4)}>
        <div className="flex items-center gap-6 rounded-full bg-fk-primary px-[44px] py-[20px] text-[40px] font-semibold text-fk-primary-foreground">
          {p.cta}
          <span className="font-normal opacity-90">{p.brand.url}</span>
        </div>
      </Enter>
    </AbsoluteFill>
  );
}

export function SaasLaunch(p: SaasLaunchProps) {
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <Series>
        <Series.Sequence durationInFrames={SCENES.hook * FPS} name="Hook">
          <Hook p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.demo * FPS} name="Demo">
          <Demo p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.features * FPS} name="Features">
          <Features p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.outro * FPS} name="Logo">
          <Outro p={p} />
        </Series.Sequence>
      </Series>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<SaasLaunchProps> = ({ props }) => ({
  durationInFrames: Math.round(SECONDS * FPS),
  props: saasLaunchSchema.parse(props),
});

export const example: ExampleModule<SaasLaunchProps> = {
  component: SaasLaunch,
  schema: saasLaunchSchema,
  props: props as SaasLaunchProps,
  calculateMetadata,
};
