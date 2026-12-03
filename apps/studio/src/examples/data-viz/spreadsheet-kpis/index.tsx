// Spreadsheet KPIs: a metrics review read from a CSV export (metrics.csv in this folder). The
// file is fetched and parsed in calculateMetadata, before rendering starts; the video shows the
// last month's KPIs, then revenue by plan over the year with two trend lines.
// 1920×1080 and 1080×1920, 30 fps, 20 seconds.
import { AreaChart, Enter, KpiCard, Sparkline, useSeconds } from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import type { CalculateMetadataFunction } from "remotion";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { ExampleModule } from "../../types";
import { parseCsv } from "@framekit/kit/core";
import props from "./props.json";
import {
  CHART_FROM_SECONDS,
  kpisOf,
  rowsFromCsv,
  SECONDS,
  spreadsheetKpisSchema,
  type MetricsRow,
  type SpreadsheetKpisProps,
} from "./schema";

const FPS = 30;
/**
 * Where the CSV is served from while rendering: the FrameKit studio copies this folder's data
 * files there. In your own project, put the CSV in public/ and use staticFile(csvFile).
 */
const DATA_DIR = "example-data/spreadsheet-kpis";

function useVertical() {
  const { width, height } = useVideoConfig();
  return height > width;
}

function Header({ p, rows }: { p: SpreadsheetKpisProps; rows: MetricsRow[] }) {
  const s = useSeconds();
  const vertical = useVertical();
  return (
    <Enter
      effect="rise"
      durationInFrames={s(0.6)}
      className={`flex flex-col gap-3 ${vertical ? "" : "max-w-[1100px]"}`}
    >
      <p className="m-0 text-[28px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
        {p.company}
      </p>
      <h1
        className={`m-0 leading-none font-semibold tracking-tight ${vertical ? "text-[84px]" : "text-[72px]"}`}
      >
        {p.title}
      </h1>
      <p className="m-0 text-[28px] text-fk-muted">
        From {p.csvFile} · {rows.length} months, {rows[0]!.month} to {rows.at(-1)!.month}
      </p>
    </Enter>
  );
}

function Kpis({ p, rows }: { p: SpreadsheetKpisProps; rows: MetricsRow[] }) {
  const s = useSeconds();
  const vertical = useVertical();
  const k = kpisOf(rows);
  const vs = `vs ${k.prevMonth}`;
  const cards = [
    <KpiCard
      key="mrr"
      label={`Revenue, ${k.month}`}
      value={k.mrr.value}
      prefix={p.currency}
      delta={k.mrr.delta}
      deltaLabel={vs}
      sparkline={k.mrr.trend}
      durationInFrames={s(1.8)}
      delayInFrames={s(0.7)}
    />,
    <KpiCard
      key="users"
      label="Active users"
      value={k.users.value}
      delta={k.users.delta}
      deltaLabel={vs}
      sparkline={k.users.trend}
      durationInFrames={s(1.8)}
      delayInFrames={s(1.0)}
    />,
    <KpiCard
      key="churn"
      label="Monthly churn"
      value={k.churn.value}
      decimals={1}
      suffix="%"
      delta={k.churn.delta}
      deltaSuffix=" pts"
      invertDelta
      deltaLabel={vs}
      sparkline={k.churn.trend}
      durationInFrames={s(1.8)}
      delayInFrames={s(1.3)}
    />,
  ];
  return (
    <div
      className={
        vertical
          ? "flex flex-col gap-[32px] text-[32px]"
          : "grid grid-cols-3 gap-[48px] pt-[40px] text-[38px]"
      }
    >
      {cards.map((card, i) => (
        <Enter key={i} effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.6 + i * 0.3)}>
          {card}
        </Enter>
      ))}
    </div>
  );
}

function Trend({
  label,
  values,
  latest,
  delay,
}: {
  label: string;
  values: number[];
  latest: string;
  delay: number;
}) {
  const s = useSeconds();
  return (
    <div className="flex flex-col gap-3 rounded-[28px] border border-fk-border bg-fk-surface p-[32px]">
      <p className="m-0 text-[28px] text-fk-muted">{label}</p>
      <p className="m-0 text-[52px] leading-none font-semibold tabular-nums">{latest}</p>
      <Sparkline
        values={values}
        trendColor
        width="100%"
        height="96px"
        strokeWidth={3}
        durationInFrames={s(1.6)}
        delayInFrames={s(delay)}
      />
    </div>
  );
}

function Revenue({ p, rows }: { p: SpreadsheetKpisProps; rows: MetricsRow[] }) {
  const s = useSeconds();
  const vertical = useVertical();
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <div
      className={vertical ? "flex flex-col gap-[40px]" : "grid grid-cols-[1fr_380px] gap-[56px]"}
    >
      <div className="flex flex-col gap-4">
        <h2 className="m-0 text-[40px] font-semibold">Revenue by plan, per month</h2>
        <AreaChart
          labels={rows.map((r) => r.month)}
          series={[
            { name: "Starter", values: rows.map((r) => r.revenue_starter) },
            { name: "Team", values: rows.map((r) => r.revenue_team) },
            { name: "Enterprise", values: rows.map((r) => r.revenue_enterprise) },
          ]}
          stacked
          reveal="draw"
          prefix={p.currency}
          height={vertical ? 640 : 560}
          durationInFrames={s(3)}
          delayInFrames={s(0.4)}
          className={vertical ? "text-[30px]" : "text-[24px]"}
        />
      </div>
      <div className={vertical ? "grid grid-cols-2 gap-[32px]" : "flex flex-col gap-[32px]"}>
        <Trend
          label="New signups"
          values={rows.map((r) => r.signups)}
          latest={fmt(rows.at(-1)!.signups)}
          delay={1.6}
        />
        <Trend
          label="Active users"
          values={rows.map((r) => r.active_users)}
          latest={fmt(rows.at(-1)!.active_users)}
          delay={2}
        />
      </div>
    </div>
  );
}

/** Cross-fades a scene in and out. */
function Scene({ length, children }: { length: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10, length - 10, length], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <div style={{ opacity }}>{children}</div>;
}

export function SpreadsheetKpis(p: SpreadsheetKpisProps) {
  const vertical = useVertical();
  const rows = p.rows;
  if (!rows) throw new Error("rows are read from csvFile in calculateMetadata");
  const preset = presets[p.theme];
  const theme = {
    ...preset,
    colors: { ...preset.colors, primary: p.accent ?? preset.colors.primary },
  };
  const chartFrom = CHART_FROM_SECONDS * FPS;
  return (
    <ThemeProvider
      theme={theme}
      className="relative h-full w-full overflow-hidden bg-fk-background"
    >
      <AbsoluteFill
        className={`gap-[64px] ${vertical ? "px-[90px] pt-[250px] pb-[400px]" : "px-[110px] py-[90px]"}`}
      >
        <Header p={p} rows={rows} />
        <div className="relative flex-1">
          <Sequence durationInFrames={chartFrom} name="KPIs" layout="none">
            <Scene length={chartFrom + 10}>
              <Kpis p={p} rows={rows} />
            </Scene>
          </Sequence>
          <Sequence from={chartFrom} name="Revenue" layout="none">
            <Scene length={SECONDS * FPS - chartFrom + 10}>
              <Revenue p={p} rows={rows} />
            </Scene>
          </Sequence>
        </div>
      </AbsoluteFill>
      <div
        className={`absolute flex items-center gap-3 rounded-full border border-fk-border bg-fk-surface px-6 py-2.5 text-[26px] font-medium text-fk-muted ${
          vertical ? "top-[160px] left-[90px]" : "top-[90px] right-[110px]"
        }`}
      >
        <span className="h-3 w-3 rounded-full bg-fk-primary" aria-hidden="true" />
        {p.dataNote}
      </div>
    </ThemeProvider>
  );
}

export const calculateMetadata: CalculateMetadataFunction<SpreadsheetKpisProps> = async ({
  props,
  abortSignal,
}) => {
  const p = spreadsheetKpisSchema.parse(props);
  let rows = p.rows;
  if (!rows) {
    const res = await fetch(staticFile(`${DATA_DIR}/${p.csvFile}`), { signal: abortSignal });
    if (!res.ok) throw new Error(`Couldn't load ${p.csvFile} (HTTP ${res.status})`);
    rows = rowsFromCsv(parseCsv(await res.text()));
    if (rows.length < 2) throw new Error(`${p.csvFile} needs at least two months of data`);
  }
  return { durationInFrames: SECONDS * FPS, props: { ...p, rows } };
};

export const example: ExampleModule<SpreadsheetKpisProps> = {
  component: SpreadsheetKpis,
  schema: spreadsheetKpisSchema,
  props: props as SpreadsheetKpisProps,
  calculateMetadata,
};
