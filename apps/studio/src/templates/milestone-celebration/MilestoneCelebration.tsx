import * as R from "@framekit/kit/remotion";
import { milestoneCelebrationMeta } from "../meta";
import { useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import { Confetti } from "./Confetti";
import type { MilestoneCelebrationProps } from "./schema";

type P = MilestoneCelebrationProps;

/** Seconds the number takes to count up; the first burst fires as it lands. */
const COUNT_SECONDS = 2.6;
const COUNT_DELAY = 0.6;

function Count({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const m = p.milestone;
  const size = { vertical: "text-[200px]", square: "text-[190px]", landscape: "text-[220px]" }[
    format
  ];
  return (
    <>
      <Center className="gap-6 text-center">
        {m.eyebrow && (
          <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
            <div className="text-[40px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
              {m.eyebrow}
            </div>
          </R.Enter>
        )}
        <R.Counter
          from={m.from ?? 0}
          to={m.value}
          prefix={m.prefix}
          suffix={m.suffix}
          easing="easeOutCubic"
          durationInFrames={s(COUNT_SECONDS)}
          delayInFrames={s(COUNT_DELAY)}
          className={`${size} leading-none font-bold tracking-tight`}
        />
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(COUNT_DELAY + 1.2)}>
          <div className="text-[56px] font-semibold text-fk-muted">{m.label}</div>
        </R.Enter>
      </Center>
      {p.confetti !== false && (
        <Confetti
          seed={`${p.seed ?? "milestone"}-count`}
          delayInFrames={s(COUNT_DELAY + COUNT_SECONDS - 0.15)}
          seconds={3}
        />
      )}
    </>
  );
}

function Headline({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-10 text-center">
      <R.WordReveal
        as="h2"
        text={p.headline}
        durationInFrames={s(1.4)}
        delayInFrames={s(0.2)}
        className={`m-0 max-w-[16em] ${format === "landscape" ? "text-[84px]" : "text-[76px]"} leading-[1.08] font-bold tracking-tight text-balance`}
      />
      {p.subline && (
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.5)}>
          <div className="max-w-[26em] text-[36px] text-balance text-fk-muted">{p.subline}</div>
        </R.Enter>
      )}
    </Center>
  );
}

function Places({ m }: { m: NonNullable<P["map"]> }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <div className="flex flex-1 flex-col justify-center gap-12">
      <Heading title={m.title} />
      <R.MapPins
        pins={m.pins}
        order="west-east"
        durationInFrames={s(0.35 * m.pins.length + 1.2)}
        delayInFrames={s(0.6)}
        className={format === "landscape" ? "text-[24px]" : "text-[26px]"}
      />
    </div>
  );
}

function Thanks({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <>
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
          delayInFrames={s(1.4)}
          className="m-0 max-w-[900px] text-[68px] leading-[1.08] font-bold tracking-tight text-balance"
        />
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.2)}>
          <div className="text-[34px] text-fk-muted">{p.thanks.subline}</div>
        </R.Enter>
      </Center>
      {p.confetti !== false && (
        <Confetti
          seed={`${p.seed ?? "milestone"}-thanks`}
          delayInFrames={s(1.6)}
          seconds={3}
          count={70}
          origin={{ x: 0.5, y: 0.75 }}
        />
      )}
    </>
  );
}

export const milestoneCelebration = defineTemplate<P>({
  ...milestoneCelebrationMeta,
  scenes: (p): Scene[] => [
    { id: "count", seconds: 5.5, render: () => <Count p={p} /> },
    { id: "headline", seconds: 4, render: () => <Headline p={p} /> },
    ...(p.map
      ? [
          {
            id: "map",
            seconds: 3 + 0.35 * p.map.pins.length,
            render: () => <Places m={p.map!} />,
          },
        ]
      : []),
    { id: "thanks", seconds: 5, render: () => <Thanks p={p} /> },
  ],
});
