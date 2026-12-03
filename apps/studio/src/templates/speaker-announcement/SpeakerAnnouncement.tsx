import * as R from "@framekit/kit/remotion";
import { speakerAnnouncementMeta } from "../meta";
import { useFormat } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { SpeakerAnnouncementProps } from "./schema";

type P = SpeakerAnnouncementProps;

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-10 text-center">
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
        <div className="text-[34px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
          {p.event.name}
        </div>
      </R.Enter>
      <R.KineticHeadline
        text={p.headline ?? "Our next speaker"}
        effect="slam"
        exit
        durationInFrames={s(2.8)}
        delayInFrames={s(0.3)}
        className={`max-w-[10em] ${format === "landscape" ? "text-[140px]" : "text-[120px]"} text-balance`}
      />
    </Center>
  );
}

function Photo({ p, size }: { p: P; size: number }) {
  const initials = p.speaker.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className="shrink-0 overflow-hidden rounded-full border-[6px] border-fk-primary"
      style={{ width: size, height: size }}
    >
      {p.speaker.photo ? (
        <img src={asset(p.speaker.photo)} alt="" className="h-full w-full object-cover" />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-fk-surface font-bold"
          style={{ fontSize: size * 0.34 }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}

function Speaker({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const landscape = format === "landscape";
  return (
    <div className="flex flex-1 flex-col">
      <div
        className={`flex flex-1 items-center ${landscape ? "gap-20" : "flex-col justify-center gap-12 text-center"}`}
      >
        <R.Enter effect="zoom" durationInFrames={s(0.7)} delayInFrames={s(0.1)}>
          <Photo p={p} size={format === "square" ? 280 : 400} />
        </R.Enter>
        <div className={`flex flex-col gap-10 ${landscape ? "flex-1" : "items-center"}`}>
          <R.LowerThird
            name={p.speaker.name}
            role={p.speaker.role}
            durationInFrames={s(1)}
            delayInFrames={s(0.5)}
            className="text-[44px]"
          />
          <R.WordReveal
            as="h2"
            text={`“${p.speaker.talk}”`}
            durationInFrames={s(1.4)}
            delayInFrames={s(1.2)}
            className={`m-0 max-w-[15em] ${format === "vertical" ? "text-[62px]" : "text-[56px]"} leading-[1.12] font-bold tracking-tight text-balance`}
          />
        </div>
      </div>
      {p.topics && p.topics.length > 0 && (
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2)}>
          <R.TickerMarquee
            items={p.topics.map((text) => ({ text }))}
            label="Topics"
            separator="slash"
            copies={4}
            className="rounded-[18px] text-[30px]"
          />
        </R.Enter>
      )}
    </div>
  );
}

function Details({ p }: { p: P }) {
  const s = R.useSeconds();
  const items = [p.event.date, p.event.time, p.event.place].filter((x): x is string => !!x);
  return (
    <Center className="gap-14">
      <R.KineticHeadline
        text="When and where"
        effect="mask"
        durationInFrames={s(1)}
        delayInFrames={s(0.1)}
        className="text-[84px]"
      />
      <R.StaggerList
        items={items}
        marker="dot"
        gap="0.7em"
        durationInFrames={s(0.4 * items.length + 0.6)}
        delayInFrames={s(0.8)}
        className="text-[52px] font-semibold"
      />
    </Center>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.event.logo)}
        name={p.event.name}
        durationInFrames={s(1.6)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.KineticHeadline
        text={p.cta ?? "Save your seat"}
        emphasis={[(p.cta ?? "Save your seat").split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(1.2)}
        className="text-[96px]"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2.2)}>
        <div className="text-[40px] font-semibold text-fk-primary">{p.event.url}</div>
      </R.Enter>
    </Center>
  );
}

export const speakerAnnouncement = defineTemplate<P>({
  ...speakerAnnouncementMeta,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 3.4, render: () => <Intro p={p} /> },
    { id: "speaker", seconds: 6, render: () => <Speaker p={p} /> },
    { id: "details", seconds: 4, render: () => <Details p={p} /> },
    { id: "cta", seconds: 4.5, render: () => <Cta p={p} /> },
  ],
});
