import { cursorTimeline, type CursorWaypoint } from "@framekit/kit/core";
import * as R from "@framekit/kit/remotion";
import { useFormat, type Format } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import { productLaunchSample, productLaunchSchema, type ProductLaunchProps } from "./schema";

type P = ProductLaunchProps;

// ---------------------------------------------------------------- intro

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = { vertical: "text-[50px]", square: "text-[44px]", landscape: "text-[46px]" }[
    useFormat()
  ];
  return (
    <Center>
      <R.TitleCard
        eyebrow={p.intro.eyebrow}
        title={p.intro.title}
        subtitle={p.intro.subtitle}
        durationInFrames={s(2.4)}
        delayInFrames={s(0.3)}
        className={`max-w-[26em] ${size}`}
      />
    </Center>
  );
}

// ---------------------------------------------------------------- demo

/** Browser size per format, in pixels; the page area keeps the given aspect ratio. */
const BROWSER: Record<Format, { width: number; aspect: string; className: string }> = {
  vertical: { width: 900, aspect: "4 / 5", className: "w-[900px] text-[22px]" },
  square: { width: 900, aspect: "16 / 10", className: "w-[900px] text-[20px]" },
  landscape: { width: 1100, aspect: "16 / 10", className: "w-[1100px] text-[22px]" },
};

const INPUT_FONT_PX = 26;
const FRAME_IN = 1.2;
const CURSOR_DELAY = 1.1;
const CURSOR_SECONDS = 5;

/**
 * Times the demo so the cursor's clicks land on the input (focus) and on the button
 * (press). Everything derives from the kit's own cursor timeline, so editing the prompt or
 * the button label keeps the choreography in sync.
 */
export function demoChoreography(buttonLabel: string, pageWidth: number) {
  // The input row spans 10%..90% of the page; the button sits at its right end.
  const buttonPx = (buttonLabel.length * 0.6 + 2.4) * INPUT_FONT_PX;
  const buttonX = 90 - (buttonPx / 2 / pageWidth) * 100;
  const fieldX = (10 + (90 - (buttonPx / pageWidth) * 100)) / 2;
  const waypoints: CursorWaypoint[] = [
    { x: 84, y: 88 },
    { x: fieldX, y: 50, click: true, pause: 1.9 },
    { x: buttonX, y: 50, click: true, pause: 0.3 },
    { x: buttonX - 8, y: 70 },
  ];
  const { events, total } = cursorTimeline(waypoints);
  const k = CURSOR_SECONDS / total;
  const clicks = events.filter((e) => e.kind === "click").map((e) => CURSOR_DELAY + e.start * k);
  const [click1 = 0, click2 = 0] = clicks;
  // TypingInput focuses at ~15% of its progress and presses its button at ~91%.
  const inputSeconds = (click2 + 0.12 - (click1 + 0.08)) / (0.91 - 0.15);
  const inputDelay = click1 + 0.08 - 0.15 * inputSeconds;
  return {
    waypoints,
    clicks: [click1, click2],
    inputSeconds,
    inputDelay,
    toastDelay: click2 + 0.5,
  };
}

function Demo({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const b = BROWSER[format];
  const c = demoChoreography(p.demo.buttonLabel, b.width);
  const landscape = format === "landscape";
  return (
    <div
      className={
        landscape
          ? "flex flex-1 items-center gap-16"
          : "flex flex-1 flex-col items-center justify-center gap-12"
      }
    >
      <R.WordReveal
        as="h2"
        text={p.demo.caption}
        durationInFrames={s(1.2)}
        delayInFrames={s(0.2)}
        className={
          landscape
            ? "m-0 w-[440px] shrink-0 text-[64px] leading-[1.05] font-bold tracking-tight"
            : "m-0 max-w-[900px] text-center text-[60px] leading-[1.05] font-bold tracking-tight"
        }
      />
      <R.BrowserFrame
        url={p.demo.url}
        screenshot={asset(p.demo.screenshot)}
        aspectRatio={b.aspect}
        durationInFrames={s(FRAME_IN)}
        className={`shrink-0 ${b.className}`}
      >
        <R.Enter
          effect="fade"
          durationInFrames={s(0.4)}
          delayInFrames={s(c.inputDelay)}
          className="absolute inset-0 bg-black/45"
        />
        <div className="absolute inset-x-[10%] top-1/2 -translate-y-1/2 text-[26px]">
          <R.TypingInput
            text={p.demo.prompt}
            placeholder={p.demo.placeholder}
            buttonLabel={p.demo.buttonLabel}
            icon="sparkle"
            durationInFrames={s(c.inputSeconds)}
            delayInFrames={s(c.inputDelay)}
          />
        </div>
        <div className="absolute top-[5%] right-[4%] text-[22px]">
          <R.ToastPop
            title={p.demo.toastTitle}
            description={p.demo.toastDescription}
            variant="success"
            from="top"
            durationInFrames={s(1)}
            delayInFrames={s(c.toastDelay)}
          />
        </div>
        <R.AnimatedCursor
          waypoints={c.waypoints}
          size={40}
          durationInFrames={s(CURSOR_SECONDS)}
          delayInFrames={s(CURSOR_DELAY)}
        />
      </R.BrowserFrame>
    </div>
  );
}

// ---------------------------------------------------------------- features

function Features({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const landscape = format === "landscape";
  const n = p.features.items.length;
  return (
    <div
      className={
        landscape ? "flex flex-1 items-center gap-24" : "flex flex-1 flex-col justify-center gap-14"
      }
    >
      <R.WordReveal
        as="h2"
        text={p.features.title}
        durationInFrames={s(1)}
        delayInFrames={s(0.2)}
        className={
          landscape
            ? "m-0 w-[620px] shrink-0 text-[84px] leading-none font-bold tracking-tight"
            : "m-0 text-[76px] leading-none font-bold tracking-tight"
        }
      />
      <R.StaggerList
        items={p.features.items}
        marker="check"
        gap="0.9em"
        durationInFrames={s(0.45 * n + 0.6)}
        delayInFrames={s(0.9)}
        className={format === "vertical" ? "text-[44px]" : "text-[40px]"}
      />
    </div>
  );
}

// ---------------------------------------------------------------- outro

function Outro({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-16">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        tagline={p.product.tagline}
        durationInFrames={s(2)}
        delayInFrames={s(0.2)}
        className="text-[44px]"
      />
      <R.Enter effect="pop" durationInFrames={s(0.6)} delayInFrames={s(2.2)}>
        <div className="flex flex-col items-center gap-5">
          <div className="text-[44px] font-semibold">{p.outro.headline}</div>
          <div className="rounded-full bg-fk-primary px-14 py-6 text-[44px] font-bold text-fk-primary-foreground">
            {p.outro.cta}
          </div>
        </div>
      </R.Enter>
      <R.Typewriter
        as="div"
        text={p.product.url}
        durationInFrames={s(1.2)}
        delayInFrames={s(2.9)}
        className="font-fk-mono text-[36px] text-fk-muted"
      />
    </Center>
  );
}

// ---------------------------------------------------------------- template

export const productLaunch = defineTemplate<P>({
  id: "ProductLaunch",
  title: "Product launch",
  description:
    "Title card, a product demo in a browser with a typed prompt and cursor clicks, a feature list, and a logo outro with a call to action.",
  script: "launch",
  schema: productLaunchSchema,
  sample: productLaunchSample,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 5, render: () => <Intro p={p} /> },
    { id: "demo", seconds: 12, render: () => <Demo p={p} /> },
    {
      id: "features",
      seconds: 4.5 + 0.9 * p.features.items.length,
      render: () => <Features p={p} />,
    },
    { id: "outro", seconds: 6, render: () => <Outro p={p} /> },
  ],
});
