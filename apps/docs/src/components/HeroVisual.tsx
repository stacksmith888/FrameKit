"use client";

import { BarChart, BrowserFrame, Counter, ThemeProvider } from "@framekit/kit/web";

const signups = [
  { label: "Jan", value: 420 },
  { label: "Feb", value: 580 },
  { label: "Mar", value: 510 },
  { label: "Apr", value: 760 },
  { label: "May", value: 890 },
  { label: "Jun", value: 1140 },
];

/** The landing-page hero, built from three free kit components running live. */
export function HeroVisual() {
  return (
    <ThemeProvider theme="midnight" className="rounded-2xl p-4 sm:p-6">
      <BrowserFrame
        url="app.acme-analytics.dev"
        aspectRatio="auto"
        trigger="load"
        durationMs={900}
        className="text-[13px] sm:text-[15px]"
      >
        <div className="flex flex-col gap-5 p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
              <div className="text-sm text-fk-muted">Monthly revenue</div>
              <Counter
                from={0}
                to={128400}
                prefix="$"
                trigger="load"
                delayMs={400}
                durationMs={1800}
                className="text-3xl font-bold tracking-tight"
              />
            </div>
            <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
              <div className="text-sm text-fk-muted">Active teams</div>
              <Counter
                from={0}
                to={3482}
                trigger="load"
                delayMs={600}
                durationMs={1800}
                className="text-3xl font-bold tracking-tight"
              />
            </div>
          </div>
          <div className="rounded-xl border border-fk-border bg-fk-surface p-4">
            <div className="mb-3 text-sm font-semibold">New signups</div>
            <BarChart data={signups} height={200} trigger="load" delayMs={700} durationMs={1600} />
          </div>
        </div>
      </BrowserFrame>
    </ThemeProvider>
  );
}
