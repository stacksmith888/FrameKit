// AI assistant demo: a fictional analytics product's assistant answers questions about the
// dashboard in a streamed chat, then the same from a terminal. The conversation is scripted in
// props.json (no AI runs). 1920×1080, 30 fps, 30 seconds.
import {
  BarChart,
  ChatConversation,
  DashboardMockup,
  Enter,
  KineticHeadline,
  LineChart,
  TerminalTyper,
  TitleCard,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, Series } from "remotion";
import type { ExampleModule } from "../../types";
import props from "./props.json";
import { aiAssistantSchema, SCENES, SECONDS, type AiAssistantProps } from "./schema";

const FPS = 30;

function Hook({ p }: { p: AiAssistantProps }) {
  const s = useSeconds();
  return (
    <AbsoluteFill className="items-center justify-center gap-[32px]">
      <p className="m-0 text-[34px] font-semibold tracking-[0.14em] text-fk-primary uppercase">
        {p.product.assistant}
      </p>
      <KineticHeadline
        text={p.hook}
        effect="mask"
        durationInFrames={s(1.1)}
        delayInFrames={s(0.3)}
        className="text-[124px] font-semibold tracking-tight"
      />
    </AbsoluteFill>
  );
}

function Chat({ p }: { p: AiAssistantProps }) {
  const s = useSeconds();
  const d = p.dashboard;
  return (
    <AbsoluteFill className="flex-row items-center justify-center gap-[48px] px-[80px]">
      <Enter effect="rise" durationInFrames={s(0.7)} className="shrink-0">
        <DashboardMockup
          title={p.product.name}
          nav={["Overview", "Funnels", "Reports"]}
          metrics={d.metrics}
          panelTitles={[d.line.title, d.bars.title]}
          columns={1}
          aspectRatio="1 / 1"
          panels={[
            <LineChart
              key="line"
              series={[{ name: d.line.title, values: d.line.values }]}
              labels={d.line.labels}
              height="100%"
              showLegend={false}
              durationInFrames={s(1.4)}
              delayInFrames={s(1)}
            />,
            <BarChart
              key="bars"
              data={d.bars.data}
              max={Math.max(...d.bars.data.map((b) => b.value)) * 1.2}
              orientation="horizontal"
              height="100%"
              durationInFrames={s(1.2)}
              delayInFrames={s(1.3)}
            />,
          ]}
          durationInFrames={s(1.6)}
          delayInFrames={s(0.2)}
          className="w-[900px] text-[19px]"
        />
      </Enter>
      <Enter
        effect="slide-left"
        durationInFrames={s(0.7)}
        delayInFrames={s(0.8)}
        className="shrink-0"
      >
        <ChatConversation
          messages={p.messages}
          title={p.product.assistant}
          subtitle="Answers from your data"
          height="24em"
          durationInFrames={s(SCENES.chat - 3)}
          delayInFrames={s(1.6)}
          className="w-[760px] text-[26px]"
        />
      </Enter>
    </AbsoluteFill>
  );
}

function Terminal({ p }: { p: AiAssistantProps }) {
  const s = useSeconds();
  return (
    <AbsoluteFill className="items-center justify-center gap-[56px]">
      <KineticHeadline
        text={p.terminal.title}
        effect="mask"
        durationInFrames={s(0.8)}
        className="text-[80px] font-semibold tracking-tight"
      />
      <TerminalTyper
        steps={p.terminal.steps}
        title={p.product.name}
        height="9em"
        durationInFrames={s(SCENES.terminal - 1.6)}
        delayInFrames={s(0.6)}
        className="w-[1360px] text-[34px]"
      />
    </AbsoluteFill>
  );
}

function Outro({ p }: { p: AiAssistantProps }) {
  const s = useSeconds();
  return (
    <AbsoluteFill className="items-center justify-center gap-[40px]">
      <TitleCard
        eyebrow={p.product.assistant}
        title={p.outro}
        subtitle={p.product.url}
        durationInFrames={s(1.2)}
        className="text-[64px]"
      />
    </AbsoluteFill>
  );
}

export function AiAssistantDemo(p: AiAssistantProps) {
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
      <div className="absolute top-[28px] right-[40px] z-10 flex items-center gap-3 rounded-full border border-fk-border bg-fk-surface px-5 py-2 text-[24px] font-medium text-fk-muted">
        <span className="h-3 w-3 rounded-full bg-fk-primary" aria-hidden="true" />
        {p.dashboard.title}
      </div>
      <Series>
        <Series.Sequence durationInFrames={SCENES.hook * FPS} name="Hook">
          <Hook p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.chat * FPS} name="Dashboard and chat">
          <Chat p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.terminal * FPS} name="Terminal">
          <Terminal p={p} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENES.outro * FPS} name="End card">
          <Outro p={p} />
        </Series.Sequence>
      </Series>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<AiAssistantProps> = ({ props }) => ({
  durationInFrames: SECONDS * FPS,
  props: aiAssistantSchema.parse(props),
});

export const example: ExampleModule<AiAssistantProps> = {
  component: AiAssistantDemo,
  schema: aiAssistantSchema,
  props: props as AiAssistantProps,
  calculateMetadata,
};
