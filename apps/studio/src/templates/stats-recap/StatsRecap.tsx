import * as R from "@framekit/kit/remotion";
import { useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { statsRecapMeta } from "../meta";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import { type StatsRecapProps } from "./schema";

type P = StatsRecapProps;

function Title({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = { vertical: "text-[52px]", square: "text-[46px]", landscape: "text-[48px]" }[
    useFormat()
  ];
  return (
    <Center>
      <R.TitleCard
        eyebrow={p.company.name}
        title={p.title ?? `${p.period} in numbers`}
        subtitle={p.subtitle}
        durationInFrames={s(2.2)}
        delayInFrames={s(0.3)}
        className={`max-w-[24em] ${size}`}
      />
    </Center>
  );
}

/** A metric that could not be measured: a dash, no count-up, delta or sparkline. */
const UNAVAILABLE = {
  value: 0,
  format: () => "—",
  delta: undefined,
  sparkline: undefined,
} as const;

function Kpis({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const grid = {
    vertical: "grid-cols-2 gap-6 text-[27px]",
    square: "grid-cols-2 gap-7 text-[28px]",
    landscape: "grid-cols-2 gap-8 text-[30px] w-[1400px] self-center",
  }[format];
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={p.period} title="The headline numbers" />
      <div className={`grid ${grid}`}>
        {p.kpis.map((k, i) => (
          <R.KpiCard
            key={k.label}
            {...k}
            {...(k.value === null ? UNAVAILABLE : { value: k.value })}
            durationInFrames={s(2)}
            delayInFrames={s(0.8 + i * 0.3)}
          />
        ))}
      </div>
    </div>
  );
}

function Bars({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const vertical = format === "vertical";
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={p.period} title={p.bars.title} />
      <R.BarChart
        data={p.bars.data}
        prefix={p.bars.prefix}
        suffix={p.bars.suffix}
        orientation={vertical ? "horizontal" : "vertical"}
        height={format === "landscape" ? 560 : 520}
        durationInFrames={s(2.2)}
        delayInFrames={s(0.7)}
        className={vertical ? "text-[46px]" : "text-[28px]"}
      />
    </div>
  );
}

function Trend({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={p.period} title={p.trend.title} />
      <R.LineChart
        labels={p.trend.labels}
        series={p.trend.series}
        height={{ vertical: 820, square: 500, landscape: 560 }[format]}
        durationInFrames={s(2.6)}
        delayInFrames={s(0.7)}
        className={format === "vertical" ? "text-[30px]" : "text-[26px]"}
      />
    </div>
  );
}

function Closing({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.company.logo)}
        name={p.company.name}
        durationInFrames={s(1.8)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.WordReveal
        as="h2"
        text={p.closing.headline}
        durationInFrames={s(1)}
        delayInFrames={s(1.6)}
        className="m-0 max-w-[900px] text-[64px] leading-[1.1] font-bold tracking-tight"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.4)}>
        <div className="text-[34px] text-fk-muted">{p.closing.subline}</div>
      </R.Enter>
    </Center>
  );
}

export const statsRecap = defineTemplate<P>({
  ...statsRecapMeta,
  scenes: (p): Scene[] => [
    { id: "title", seconds: 4, render: () => <Title p={p} /> },
    { id: "kpis", seconds: 4.5 + 0.3 * p.kpis.length, render: () => <Kpis p={p} /> },
    { id: "bars", seconds: 5.5, render: () => <Bars p={p} /> },
    { id: "trend", seconds: 6, render: () => <Trend p={p} /> },
    { id: "closing", seconds: 5, render: () => <Closing p={p} /> },
  ],
});
