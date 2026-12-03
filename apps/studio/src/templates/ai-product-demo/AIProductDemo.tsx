import * as R from "@framekit/kit/remotion";
import { aiProductDemoMeta } from "../meta";
import { useByFormat, useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { AIProductDemoProps } from "./schema";

type P = AIProductDemoProps;

/** Seconds the chat needs: a beat per message plus reading time for the streamed words. */
function chatSeconds(p: P) {
  const words = p.messages.reduce((n, m) => n + m.text.split(/\s+/).length, 0);
  return Math.min(16, 2.2 + p.messages.length * 0.9 + words * 0.09);
}

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-10 text-center">
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
        <div className="text-[34px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
          {p.product.name}
        </div>
      </R.Enter>
      <R.KineticHeadline
        text={p.headline}
        effect="mask"
        durationInFrames={s(1.4)}
        delayInFrames={s(0.3)}
        className={`max-w-[10em] ${format === "landscape" ? "text-[140px]" : "text-[116px]"} text-balance`}
      />
    </Center>
  );
}

function Chat({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = useByFormat({
    vertical: "w-full text-[34px]",
    square: "w-[860px] text-[30px]",
    landscape: "w-[1200px] text-[32px]",
  });
  const height = useByFormat({ vertical: "24em", square: "18em", landscape: "16em" });
  return (
    <Center>
      <R.Enter effect="rise" durationInFrames={s(0.6)} className={size}>
        <R.ChatConversation
          messages={p.messages}
          title={p.assistant ?? `${p.product.name} AI`}
          height={height}
          durationInFrames={s(chatSeconds(p) - 1.2)}
          delayInFrames={s(0.5)}
        />
      </R.Enter>
    </Center>
  );
}

function Dashboard({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const d = p.dashboard;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-12">
      <Heading eyebrow={p.product.name} title={d.title} align="center" />
      <Center>
        <R.DashboardMockup
          title={p.product.name}
          metrics={d.metrics}
          panelTitles={[d.bars.title, d.line.title]}
          columns={format === "vertical" ? 1 : 2}
          aspectRatio={format === "vertical" ? "9 / 14" : "16 / 10"}
          panels={[
            <R.BarChart
              key="bars"
              data={d.bars.data}
              height="100%"
              multicolor
              durationInFrames={s(1.4)}
              delayInFrames={s(1.6)}
            />,
            <R.LineChart
              key="line"
              series={[{ name: d.line.title, values: d.line.values }]}
              labels={d.line.labels}
              height="100%"
              showLegend={false}
              durationInFrames={s(1.6)}
              delayInFrames={s(1.8)}
            />,
          ]}
          durationInFrames={s(2.4)}
          delayInFrames={s(0.6)}
          className={useByFormat({
            vertical: "w-full text-[24px]",
            square: "w-[900px] text-[17px]",
            landscape: "w-[1240px] text-[20px]",
          })}
        />
      </Center>
    </div>
  );
}

function Terminal({ p }: { p: P }) {
  const s = R.useSeconds();
  const t = p.terminal!;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-12">
      <Heading title={t.title ?? "Or from your terminal"} align="center" />
      <Center>
        <R.TerminalTyper
          steps={t.steps}
          title={p.product.name}
          height="11em"
          durationInFrames={s(1.2 + t.steps.length * 1.6)}
          delayInFrames={s(0.6)}
          className={useByFormat({
            vertical: "w-full text-[30px]",
            square: "w-[900px] text-[28px]",
            landscape: "w-[1200px] text-[32px]",
          })}
        />
      </Center>
    </div>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  const cta = p.cta ?? "Start for free";
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        durationInFrames={s(1.6)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.KineticHeadline
        text={cta}
        emphasis={[cta.split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(1.2)}
        className="text-[96px]"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.2)}>
        <div className="text-[40px] font-semibold text-fk-primary">{p.product.url}</div>
      </R.Enter>
    </Center>
  );
}

export const aiProductDemo = defineTemplate<P>({
  ...aiProductDemoMeta,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 2.8, render: () => <Intro p={p} /> },
    { id: "chat", seconds: chatSeconds(p), render: () => <Chat p={p} /> },
    { id: "dashboard", seconds: 5.5, render: () => <Dashboard p={p} /> },
    ...(p.terminal
      ? [
          {
            id: "terminal",
            seconds: 2.4 + p.terminal.steps.length * 1.6,
            render: () => <Terminal p={p} />,
          },
        ]
      : []),
    { id: "cta", seconds: 4, render: () => <Cta p={p} /> },
  ],
});
