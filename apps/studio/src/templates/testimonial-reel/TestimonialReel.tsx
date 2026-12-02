import * as R from "@framekit/kit/remotion";
import { useFormat } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import {
  testimonialReelSample,
  testimonialReelSchema,
  type Testimonial,
  type TestimonialReelProps,
} from "./schema";

type P = TestimonialReelProps;

const QUOTE_IN = 2.4;

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = { vertical: "text-[54px]", square: "text-[48px]", landscape: "text-[50px]" }[
    useFormat()
  ];
  return (
    <Center>
      <R.TitleCard
        eyebrow={p.intro.eyebrow}
        title={p.intro.title}
        durationInFrames={s(1.8)}
        delayInFrames={s(0.2)}
        className={`max-w-[20em] ${size}`}
      />
    </Center>
  );
}

function Quote({ t }: { t: Testimonial }) {
  const s = R.useSeconds();
  const format = useFormat();
  const size = { vertical: "text-[38px]", square: "text-[30px]", landscape: "text-[38px]" }[format];
  return (
    <div className="flex flex-1 flex-col">
      <Center>
        <R.QuoteCard
          quote={t.quote}
          name={t.name}
          role={t.role}
          avatar={asset(t.avatar)}
          durationInFrames={s(QUOTE_IN)}
          delayInFrames={s(0.2)}
          className={size}
          // The quote fades in with the card, then its key phrases are swept on the frame clock.
          renderQuote={(progress) => (
            <span style={{ opacity: Math.min(1, progress * 1.6) }}>
              <R.HighlightSweep
                as="span"
                text={t.quote}
                highlight={t.highlight}
                durationInFrames={s(1.2)}
                delayInFrames={s(QUOTE_IN + 0.3)}
              />
            </span>
          )}
        />
      </Center>
      <div className={format === "vertical" ? "flex justify-center" : "flex"}>
        <R.LowerThird
          name={t.company}
          role={t.result}
          durationInFrames={s(1.2)}
          delayInFrames={s(QUOTE_IN + 0.6)}
          className={format === "vertical" ? "text-[34px]" : "text-[28px]"}
        />
      </div>
    </div>
  );
}

function Outro({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.brand.logo)}
        name={p.brand.name}
        durationInFrames={s(1.8)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.WordReveal
        as="h2"
        text={p.outro.headline}
        durationInFrames={s(1)}
        delayInFrames={s(1.6)}
        className="m-0 max-w-[900px] text-[62px] leading-[1.1] font-bold tracking-tight"
      />
      <R.Typewriter
        as="div"
        text={p.outro.url}
        durationInFrames={s(1)}
        delayInFrames={s(2.5)}
        className="font-fk-mono text-[34px] text-fk-muted"
      />
    </Center>
  );
}

export const testimonialReel = defineTemplate<P>({
  id: "TestimonialReel",
  title: "Testimonial reel",
  description:
    "Two or three customer quotes, each with highlighted key phrases and a lower third, bookended by a title and a logo outro.",
  script: "testimonials",
  schema: testimonialReelSchema,
  sample: testimonialReelSample,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 3, render: () => <Intro p={p} /> },
    ...p.testimonials.map((t, i) => ({
      id: `quote-${i + 1}`,
      seconds: 7,
      render: () => <Quote t={t} />,
    })),
    { id: "outro", seconds: 4.5, render: () => <Outro p={p} /> },
  ],
});
