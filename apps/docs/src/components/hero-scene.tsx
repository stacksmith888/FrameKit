// The landing-page hero, written once against a component set `K` and a timing helper `t` (like
// the kit demos): drawn as a still on the server from the kit's views (HeroVisual), and live with
// the web adapters once the visitor interacts (HeroLive). Plain module, so both can use it.
import type { AnyTiming, DemoKit } from "@framekit/studio/demos";

export type HeroKit = Pick<DemoKit, "BrowserFrame" | "Counter" | "BarChart">;
/** Timing props for a duration and delay in ms; empty for the still. */
export type HeroTiming = (durationMs: number, delayMs?: number) => AnyTiming & { trigger?: "load" };

const signups = [
  { label: "Jan", value: 420 },
  { label: "Feb", value: 580 },
  { label: "Mar", value: 510 },
  { label: "Apr", value: 760 },
  { label: "May", value: 890 },
  { label: "Jun", value: 1140 },
];

export function heroScene(K: HeroKit, t: HeroTiming) {
  return (
    <K.BrowserFrame
      url="app.acme-analytics.dev"
      aspectRatio="auto"
      {...t(900)}
      className="text-[13px] sm:text-[15px]"
    >
      <div className="flex flex-col gap-5 p-5 sm:p-7">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
            <div className="text-sm text-fk-muted">Monthly revenue</div>
            <K.Counter
              from={0}
              to={128400}
              prefix="$"
              {...t(1800, 400)}
              className="text-3xl font-bold tracking-tight"
            />
          </div>
          <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
            <div className="text-sm text-fk-muted">Active teams</div>
            <K.Counter
              from={0}
              to={3482}
              {...t(1800, 600)}
              className="text-3xl font-bold tracking-tight"
            />
          </div>
        </div>
        <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
          <div className="mb-3 text-sm font-semibold">New signups</div>
          <K.BarChart data={signups} height={200} {...t(1600, 700)} />
        </div>
      </div>
    </K.BrowserFrame>
  );
}
