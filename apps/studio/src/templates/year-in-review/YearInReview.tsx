import { civilFromDays, daysFromCivil, formatIsoDate, parseIsoDate } from "@framekit/kit/core";
import * as R from "@framekit/kit/remotion";
import { yearInReviewMeta } from "../meta";
import { useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { YearInReviewProps } from "./schema";

type P = YearInReviewProps;

function Title({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = { vertical: "text-[56px]", square: "text-[48px]", landscape: "text-[52px]" }[
    useFormat()
  ];
  return (
    <Center>
      <R.TitleCard
        eyebrow={p.company.name}
        title={p.title ?? `${p.year} in review`}
        subtitle={p.subtitle}
        durationInFrames={s(2.2)}
        delayInFrames={s(0.3)}
        className={`max-w-[22em] ${size}`}
      />
    </Center>
  );
}

/** A metric that could not be measured: a dash and no count-up or sparkline. */
const UNAVAILABLE = { value: 0, format: () => "—" } as const;

function Kpis({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const grid = {
    vertical: "grid-cols-1 gap-6 text-[30px]",
    square: "grid-cols-2 gap-6 text-[26px]",
    landscape: "grid-cols-2 gap-8 text-[30px] w-[1400px] self-center",
  }[format];
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={p.year} title="The year in numbers" />
      <div className={`grid ${grid}`}>
        {p.kpis.map((k, i) => (
          <div key={k.label} className="relative">
            <R.KpiCard
              label={k.label}
              prefix={k.prefix}
              suffix={k.suffix}
              decimals={k.decimals}
              {...(k.value === null ? UNAVAILABLE : { value: k.value })}
              durationInFrames={s(2)}
              delayInFrames={s(0.8 + i * 0.3)}
              className="h-full min-h-[6.6em]"
            />
            {k.value !== null && k.sparkline && (
              <div className="absolute right-[1.25em] bottom-[1.1em]">
                <R.Sparkline
                  values={k.sparkline}
                  width={format === "square" ? "5em" : "6.5em"}
                  height="2.6em"
                  durationInFrames={s(1.4)}
                  delayInFrames={s(1.4 + i * 0.3)}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Growth({ g, year }: { g: NonNullable<P["growth"]>; year: string }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={year} title={g.title} />
      <R.AreaChart
        labels={g.labels}
        series={g.series}
        stacked={g.stacked ?? true}
        prefix={g.prefix}
        height={{ vertical: 820, square: 500, landscape: 560 }[format]}
        durationInFrames={s(2.6)}
        delayInFrames={s(0.7)}
        className={format === "vertical" ? "text-[30px]" : "text-[26px]"}
      />
    </div>
  );
}

/**
 * Splits daily values at the first of the month nearest the middle, so a year can be shown as
 * two half-year grids in the narrower formats. Template-only helper.
 */
function halves(a: NonNullable<P["activity"]>) {
  const start = daysFromCivil(parseIsoDate(a.startDate) ?? { year: 1970, month: 1, day: 1 });
  const middle = Math.floor(a.values.length / 2);
  let cut = middle;
  for (let d = 0; d < 20; d++) {
    if (civilFromDays(start + middle + d).day === 1) {
      cut = middle + d;
      break;
    }
    if (civilFromDays(start + middle - d).day === 1) {
      cut = middle - d;
      break;
    }
  }
  return [
    { startDate: a.startDate, values: a.values.slice(0, cut) },
    { startDate: formatIsoDate(civilFromDays(start + cut)), values: a.values.slice(cut) },
  ];
}

function Activity({ a, year }: { a: NonNullable<P["activity"]>; year: string }) {
  const s = R.useSeconds();
  const format = useFormat();
  const total = a.values.reduce((x, y) => x + y, 0);
  const max = Math.max(1, ...a.values);
  const common = { unit: a.unit, max, showTotal: false } as const;
  return (
    <div className="flex flex-1 flex-col justify-center gap-12">
      <Heading eyebrow={year} title={a.title} />
      <div className="flex items-baseline gap-4">
        <R.Counter
          from={0}
          to={total}
          durationInFrames={s(2.4)}
          delayInFrames={s(0.6)}
          className="text-[88px] leading-none font-bold tracking-tight"
        />
        <span className="text-[36px] text-fk-muted">{a.unit}</span>
      </div>
      {format === "landscape" ? (
        <R.ContributionHeatmap
          startDate={a.startDate}
          values={a.values}
          {...common}
          durationInFrames={s(2.6)}
          delayInFrames={s(0.6)}
          className="text-[24px]"
        />
      ) : (
        <div className="flex flex-col gap-8">
          {halves(a).map((h, i) => (
            <R.ContributionHeatmap
              key={h.startDate}
              {...h}
              {...common}
              showLegend={i === 1}
              durationInFrames={s(1.8)}
              delayInFrames={s(0.6 + i * 1)}
              className={format === "vertical" ? "text-[25px]" : "text-[23px]"}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Highlights({ h, year }: { h: NonNullable<P["highlights"]>; year: string }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={year} title={h.title} />
      <R.StaggerList
        items={h.items}
        marker="check"
        gap="0.9em"
        durationInFrames={s(0.45 * h.items.length + 0.6)}
        delayInFrames={s(0.9)}
        className={format === "vertical" ? "text-[44px]" : "text-[40px]"}
      />
    </div>
  );
}

function Thanks({ p }: { p: P }) {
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
        text={p.thanks.headline}
        durationInFrames={s(1.2)}
        delayInFrames={s(1.6)}
        className="m-0 max-w-[900px] text-[68px] leading-[1.08] font-bold tracking-tight text-balance"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.4)}>
        <div className="text-[34px] text-fk-muted">{p.thanks.subline}</div>
      </R.Enter>
    </Center>
  );
}

export const yearInReview = defineTemplate<P>({
  ...yearInReviewMeta,
  scenes: (p): Scene[] => [
    { id: "title", seconds: 4.5, render: () => <Title p={p} /> },
    { id: "kpis", seconds: 5 + 0.3 * p.kpis.length, render: () => <Kpis p={p} /> },
    ...(p.growth
      ? [{ id: "growth", seconds: 6, render: () => <Growth g={p.growth!} year={p.year} /> }]
      : []),
    ...(p.activity
      ? [
          {
            id: "activity",
            seconds: 6.5,
            render: () => <Activity a={p.activity!} year={p.year} />,
          },
        ]
      : []),
    ...(p.highlights
      ? [
          {
            id: "highlights",
            seconds: 3.5 + 0.6 * p.highlights.items.length,
            render: () => <Highlights h={p.highlights!} year={p.year} />,
          },
        ]
      : []),
    { id: "thanks", seconds: 5.5, render: () => <Thanks p={p} /> },
  ],
});
