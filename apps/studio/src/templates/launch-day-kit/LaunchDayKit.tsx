import * as R from "@framekit/kit/remotion";
import type { ReactNode } from "react";
import { Img } from "remotion";
import { launchDayKitMeta } from "../meta";
import { useByFormat, useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { LaunchDayKitProps } from "./schema";

type P = LaunchDayKitProps;

const ZOOM_SECONDS = 2.4;
/** Stills show every component settled: a one-frame duration is progress 1. */
const DONE = { durationInFrames: 1 } as const;

const headline = (p: P) => p.launch.headline ?? "Launching today";
const ctaText = (p: P) => p.cta ?? "Support our launch";

function Shot({ p }: { p: P }) {
  return (
    <Img
      src={asset(p.product.screenshot)}
      alt=""
      className="h-full w-full object-cover object-top"
    />
  );
}

// ---------------------------------------------------------------- video scenes

function Hook({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <Center className="gap-10 text-center">
      <R.KineticHeadline
        text={headline(p)}
        emphasis={[headline(p).split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        exit
        durationInFrames={s(3)}
        delayInFrames={s(0.2)}
        className={`max-w-[9em] ${format === "landscape" ? "text-[150px]" : "text-[124px]"} text-balance`}
      />
      {p.launch.date && (
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(0.9)}>
          <div className="text-[40px] font-semibold text-fk-muted">{p.launch.date}</div>
        </R.Enter>
      )}
    </Center>
  );
}

function Product({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-12 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        durationInFrames={s(1.6)}
        delayInFrames={s(0.1)}
        className="text-[60px]"
      />
      <R.WordReveal
        text={p.product.tagline}
        durationInFrames={s(1.2)}
        delayInFrames={s(1.2)}
        className="max-w-[16em] text-[54px] font-semibold text-balance"
      />
    </Center>
  );
}

function Demo({ p }: { p: P }) {
  const s = R.useSeconds();
  const width = useByFormat({ vertical: "w-full", square: "w-[880px]", landscape: "w-[1240px]" });
  return (
    <Center>
      <R.BrowserFrame
        url={p.product.url}
        aspectRatio="auto"
        durationInFrames={s(0.8)}
        className={`shrink-0 text-[26px] ${width}`}
      >
        <R.CameraZoom
          regions={p.highlights}
          maxZoom={3}
          aspectRatio="16 / 10"
          durationInFrames={s(ZOOM_SECONDS * p.highlights.length + 0.8)}
          delayInFrames={s(0.9)}
        >
          <Shot p={p} />
        </R.CameraZoom>
      </R.BrowserFrame>
    </Center>
  );
}

function Features({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={p.product.name} title="What you get" />
      <R.StaggerList
        items={p.features}
        marker="check"
        gap="0.8em"
        durationInFrames={s(0.4 * p.features.length + 0.8)}
        delayInFrames={s(0.8)}
        className={format === "landscape" ? "text-[52px]" : "text-[48px]"}
      />
    </div>
  );
}

function Testimonial({ p }: { p: P }) {
  const s = R.useSeconds();
  const t = p.testimonial!;
  return (
    <Center>
      <R.QuoteCard
        quote={t.quote}
        name={t.author}
        role={t.role}
        avatar={asset(t.avatar)}
        durationInFrames={s(2.4)}
        delayInFrames={s(0.2)}
        className={useByFormat({
          vertical: "w-full text-[44px]",
          square: "w-[880px] text-[40px]",
          landscape: "w-[1300px] text-[46px]",
        })}
      />
    </Center>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-12 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        durationInFrames={s(1.4)}
        delayInFrames={s(0.2)}
        className="text-[44px]"
      />
      <R.KineticHeadline
        text={ctaText(p)}
        emphasis={[ctaText(p).split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(1)}
        className="max-w-[10em] text-[96px] text-balance"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2)}>
        <div className="flex flex-col items-center gap-4">
          <div className="text-[44px] font-semibold text-fk-primary">{p.product.url}</div>
          {p.launch.offer && <div className="text-[34px] text-fk-muted">{p.launch.offer}</div>}
        </div>
      </R.Enter>
    </Center>
  );
}

// ---------------------------------------------------------------- stills (1270×760)

/** A still's frame: the stage padding for a 1270×760 image. */
function Still({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`absolute inset-0 flex flex-col px-[90px] py-[70px] ${className ?? ""}`}>
      {children}
    </div>
  );
}

function CoverStill({ p }: { p: P }) {
  return (
    <Still className="items-center justify-center gap-8 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        {...DONE}
        className="text-[40px]"
      />
      <R.KineticHeadline
        text={headline(p)}
        emphasis={[headline(p).split(/\s+/).at(-1) ?? ""]}
        effect="mask"
        {...DONE}
        className="text-[92px]"
      />
      <p className="m-0 max-w-[22em] text-[32px] text-fk-muted">{p.product.tagline}</p>
    </Still>
  );
}

function ProductStill({ p }: { p: P }) {
  return (
    <Still className="items-center justify-center">
      <R.BrowserFrame
        url={p.product.url}
        aspectRatio="auto"
        {...DONE}
        className="w-[920px] text-[18px]"
      >
        <div className="relative" style={{ aspectRatio: "16 / 10" }}>
          <div className="absolute inset-0">
            <Shot p={p} />
          </div>
        </div>
      </R.BrowserFrame>
    </Still>
  );
}

function FeaturesStill({ p }: { p: P }) {
  return (
    <Still className="justify-center gap-10">
      <h2 className="m-0 text-[60px] leading-tight font-bold tracking-tight">
        What you get with {p.product.name}
      </h2>
      <R.StaggerList
        items={p.features}
        marker="check"
        gap="0.7em"
        {...DONE}
        className="text-[36px]"
      />
    </Still>
  );
}

function ProofStill({ p }: { p: P }) {
  const t = p.testimonial;
  if (t) {
    return (
      <Still className="items-center justify-center">
        <R.QuoteCard
          quote={t.quote}
          name={t.author}
          role={t.role}
          avatar={asset(t.avatar)}
          {...DONE}
          className="w-full text-[36px]"
        />
      </Still>
    );
  }
  // No testimonial: a close-up of the first highlight, with its label.
  const h = p.highlights[0]!;
  return (
    <Still className="items-center justify-center gap-6">
      <div className="w-[860px] overflow-hidden rounded-fk border border-fk-border">
        <R.CameraZoom regions={[h]} returnToFull={false} maxZoom={3} {...DONE}>
          <Shot p={p} />
        </R.CameraZoom>
      </div>
      <div className="text-[36px] font-bold">{h.label}</div>
    </Still>
  );
}

function CtaStill({ p }: { p: P }) {
  return (
    <Still className="items-center justify-center gap-8 text-center">
      <R.KineticHeadline
        text={ctaText(p)}
        emphasis={[ctaText(p).split(/\s+/).at(-1) ?? ""]}
        effect="mask"
        {...DONE}
        className="max-w-[12em] text-[84px] text-balance"
      />
      <div className="text-[40px] font-semibold text-fk-primary">{p.product.url}</div>
      {p.launch.offer && <div className="text-[30px] text-fk-muted">{p.launch.offer}</div>}
    </Still>
  );
}

export const launchDayKit = defineTemplate<P>({
  ...launchDayKitMeta,
  scenes: (p): Scene[] => [
    { id: "hook", seconds: 3.4, render: () => <Hook p={p} /> },
    { id: "product", seconds: 3.6, render: () => <Product p={p} /> },
    {
      id: "demo",
      seconds: 1.8 + ZOOM_SECONDS * p.highlights.length,
      render: () => <Demo p={p} />,
    },
    { id: "features", seconds: 2.6 + 0.6 * p.features.length, render: () => <Features p={p} /> },
    ...(p.testimonial
      ? [{ id: "testimonial", seconds: 5, render: () => <Testimonial p={p} /> }]
      : []),
    { id: "cta", seconds: 4.4, render: () => <Cta p={p} /> },
  ],
  stillFrames: [
    (p) => <CoverStill p={p} />,
    (p) => <ProductStill p={p} />,
    (p) => <FeaturesStill p={p} />,
    (p) => <ProofStill p={p} />,
    (p) => <CtaStill p={p} />,
  ],
});
