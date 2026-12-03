import { captionsLengthMs } from "@framekit/kit/core";
import * as R from "@framekit/kit/remotion";
import { Audio } from "@remotion/media";
import { useMemo } from "react";
import { audiogramMeta } from "../meta";
import { useFormat } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import { envelopeFromTranscript } from "./envelope";
import type { AudiogramProps } from "./schema";

type P = AudiogramProps;

/** The cover art, or the show's initials on a primary tile when there is none. */
function Cover({ p, size }: { p: P; size: number }) {
  const initials = p.show.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div
      className="shrink-0 overflow-hidden rounded-[28px] border border-fk-border shadow-2xl"
      style={{ width: size, height: size }}
    >
      {p.show.cover ? (
        <img src={asset(p.show.cover)} alt="" className="h-full w-full object-cover" />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center bg-fk-primary font-extrabold tracking-tight text-fk-primary-foreground"
          style={{ fontSize: size * 0.36 }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}

function Titles({ p, align }: { p: P; align: "left" | "center" }) {
  return (
    <div
      className={align === "center" ? "flex flex-col items-center text-center" : "flex flex-col"}
    >
      {p.show.label && (
        <div className="mb-3 text-[26px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
          {p.show.label}
        </div>
      )}
      <div className="text-[30px] font-semibold text-fk-muted">{p.show.name}</div>
      <div className="mt-2 text-[48px] leading-[1.1] font-bold tracking-tight text-balance">
        {p.show.episode}
      </div>
    </div>
  );
}

function Clip({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const samples = useMemo(() => envelopeFromTranscript(p.transcript), [p.transcript]);
  const wave = p.audio ? { src: asset(p.audio) } : { samples, samplesPerSecond: 30 };
  const captions = (
    <R.Captions
      words={p.transcript}
      activeStyle={p.captionStyle ?? "pill"}
      maxCharsPerLine={format === "landscape" ? 30 : 22}
      className={format === "vertical" ? "text-[64px]" : "text-[54px]"}
    />
  );
  const waveform = (
    <R.AudioWaveform
      {...wave}
      bars={format === "landscape" ? 64 : 44}
      height={format === "vertical" ? "200px" : "150px"}
    />
  );
  return (
    <>
      {p.audio && <Audio src={asset(p.audio)} />}
      {format === "landscape" ? (
        <div className="flex flex-1 items-center gap-20">
          <R.Enter effect="zoom" durationInFrames={s(0.6)}>
            <Cover p={p} size={520} />
          </R.Enter>
          <div className="flex min-w-0 flex-1 flex-col gap-10">
            <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
              <Titles p={p} align="left" />
            </R.Enter>
            {waveform}
            <div className="flex">{captions}</div>
          </div>
        </div>
      ) : (
        <Center className="gap-12">
          <R.Enter effect="zoom" durationInFrames={s(0.6)}>
            <Cover p={p} size={format === "vertical" ? 520 : 300} />
          </R.Enter>
          <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.1)}>
            <Titles p={p} align="center" />
          </R.Enter>
          <div className="w-full">{waveform}</div>
          {captions}
        </Center>
      )}
    </>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-12 text-center">
      <R.Enter effect="zoom" durationInFrames={s(0.6)}>
        <Cover p={p} size={format === "square" ? 220 : 280} />
      </R.Enter>
      <R.KineticHeadline
        text={p.cta.headline}
        effect="mask"
        durationInFrames={s(1.2)}
        delayInFrames={s(0.3)}
        className="max-w-[14em] text-[80px] text-balance"
      />
      {p.cta.subline && (
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.3)}>
          <div className="text-[38px] font-semibold text-fk-primary">{p.cta.subline}</div>
        </R.Enter>
      )}
    </Center>
  );
}

/** The clip runs for the transcript (last word plus the captions' hold), the audio's length. */
export function clipSeconds(p: P): number {
  return captionsLengthMs(p.transcript) / 1000 + 0.3;
}

export const audiogram = defineTemplate<P>({
  ...audiogramMeta,
  scenes: (p): Scene[] => [
    { id: "clip", seconds: clipSeconds(p), render: () => <Clip p={p} /> },
    { id: "cta", seconds: 4.5, render: () => <Cta p={p} /> },
  ],
});
