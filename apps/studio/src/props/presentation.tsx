// How one component is shown on its own, driven by schema props: on the 1280×720 stage in
// Remotion Studio ("Props" folder) and in the docs playground (web adapter and Player).
// Mode-independent like the demos: it renders with whatever component set `K` it is given.
import type { ComponentName, PropsSpec } from "@framekit/kit/schemas";
// The slot helpers alone: the schemas barrel would bring every schema and Remotion with it.
import { toComponentProps, type AssetResolver } from "@framekit/kit/schemas/slots";
import type { Timing } from "@framekit/kit/schemas/timing";
import type { ComponentType, ReactNode } from "react";
import { DEMO_STAGE, type DemoKit, type DemoTiming } from "../demos/types";

export type Presentation = {
  /** Fixed classes on the component (sizes are pixels on the 1280×720 stage). */
  className?: string;
  /** Surroundings some components need to make sense alone. */
  frame?: "browser" | "backdrop";
};

export const PRESENTATION: Record<ComponentName, Presentation> = {
  Counter: { className: "text-[150px] leading-none font-bold tracking-tight" },
  BarChart: { className: "w-[960px] text-[22px]" },
  LineChart: { className: "w-[1040px] text-[22px]" },
  ProgressRing: { className: "text-[26px]" },
  KpiCard: { className: "w-[420px] text-[24px]" },
  ComparisonBars: { className: "w-[880px] text-[24px]" },
  WordReveal: {
    className: "m-0 max-w-[1000px] text-center text-[84px] leading-[1.05] font-bold tracking-tight",
  },
  Typewriter: { className: "font-fk-mono text-[48px]" },
  HighlightSweep: {
    className:
      "m-0 max-w-[1000px] text-center text-[60px] leading-[1.2] font-semibold tracking-tight",
  },
  TitleCard: { className: "max-w-[1100px] text-[34px]" },
  QuoteCard: { className: "max-w-[1000px] text-[28px]" },
  BrowserFrame: { className: "w-[960px] text-[18px]" },
  PhoneFrame: {},
  TypingInput: { className: "w-[820px] text-[30px]" },
  AnimatedCursor: { frame: "browser" },
  ToastPop: { className: "w-[560px] text-[24px]" },
  CodeTyper: { className: "w-[980px] text-[26px]" },
  StaggerList: { className: "w-[760px] text-[32px]" },
  GridReveal: { className: "w-[1100px] text-[28px]" },
  Enter: { className: "w-[420px] text-[32px]" },
  WipeTransition: {
    className: "h-[520px] w-[1000px] overflow-hidden rounded-fk border border-fk-border",
  },
  SplitCompare: {
    className: "h-[520px] w-[1000px] rounded-fk border border-fk-border text-[22px]",
  },
  LogoReveal: { className: "text-[40px]" },
  LowerThird: { className: "absolute bottom-[90px] left-[90px] text-[30px]", frame: "backdrop" },
  ContributionHeatmap: { className: "text-[17px]" },
  AreaChart: { className: "w-[1040px] text-[22px]" },
  Sparkline: { className: "w-[900px] text-[24px]" },
  RaceBarChart: { className: "w-[1040px] text-[24px]" },
  FunnelChart: { className: "w-[960px] text-[26px]" },
  Leaderboard: { className: "w-[760px] text-[28px]" },
  MapPins: { className: "w-[1160px] text-[18px]" },
  Captions: { className: "w-[1040px] text-[56px]" },
  KineticHeadline: { className: "text-[96px] text-center" },
  TickerMarquee: { className: "w-[1100px] text-[30px]" },
  AudioWaveform: { className: "w-[900px] text-[40px]" },
  ChatConversation: { className: "w-[720px] text-[24px]" },
  TerminalTyper: { className: "w-[820px] text-[22px]" },
  NotificationStack: { className: "w-[560px] text-[24px]" },
  DashboardMockup: { className: "w-[1100px] text-[18px]" },
  SocialPostCard: { className: "w-[640px] text-[26px]" },
  CameraZoom: { className: "w-[1000px]" },
  SpotlightMask: { className: "w-[1000px] text-[22px]" },
  SegmentedProgress: { className: "w-[900px]" },
  GradientBackdrop: { className: "h-[560px] w-[1000px] rounded-[28px] border border-fk-border" },
  DataNote: { className: "text-[30px]" },
};

/** The browser frame AnimatedCursor moves over. */
export const CURSOR_FRAME = {
  url: "app.acme.com/overview",
  screenshot: "/templates/dashboard.svg",
  className: "w-[960px] text-[18px]",
} as const;

/** Classes of the backdrop LowerThird sits on. */
export const BACKDROP_CLASS =
  "relative h-full w-full bg-[linear-gradient(135deg,var(--fk-surface),var(--fk-background))]";

/** Seconds of stillness after the animation, so the final state stays on screen. */
export const TAIL_SECONDS = 1;

/** Video length in frames for a component animation with the given timing. */
export function componentDuration(timing: Timing, fps: number = DEMO_STAGE.fps): number {
  return Math.max(1, Math.ceil((timing.delay + timing.duration + TAIL_SECONDS) * fps));
}

type AnyComponent = ComponentType<Record<string, unknown>>;

/**
 * Renders component `name` with schema values `values` (already validated against `spec`),
 * using the component set `K` (web or Remotion adapters) and timing helper `t`.
 */
export function renderProps({
  name,
  spec,
  K,
  t,
  values,
  timing,
  asset,
}: {
  name: ComponentName;
  /** The component's spec (COMPONENT_PROPS[name]); its meta says which fields are slots. */
  spec: PropsSpec;
  K: DemoKit;
  t: DemoTiming;
  values: Record<string, unknown>;
  timing: Timing;
  asset?: AssetResolver;
}): ReactNode {
  const { className, frame } = PRESENTATION[name];
  const Component = K[name] as unknown as AnyComponent;
  const element = (
    <Component
      {...toComponentProps(spec, values, asset)}
      {...t(timing.duration, timing.delay)}
      className={className}
    />
  );
  if (frame === "browser") {
    const Browser = K.BrowserFrame as unknown as AnyComponent;
    return (
      <Browser
        url={CURSOR_FRAME.url}
        screenshot={asset ? asset(CURSOR_FRAME.screenshot) : CURSOR_FRAME.screenshot}
        {...t(0.6)}
        className={CURSOR_FRAME.className}
      >
        {element}
      </Browser>
    );
  }
  if (frame === "backdrop") return <div className={BACKDROP_CLASS}>{element}</div>;
  return element;
}
