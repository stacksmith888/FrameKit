// The Dewdrop app's two screens, drawn for this example: today's habits with a streak card, and
// the week. Sizes are in em, scaled by the PhoneFrame's width.
import { BarChart } from "@framekit/kit/remotion";
import type { MobileAppProps } from "./schema";

function Flame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.2 1-3.8 2.2-5 .2 1.6 1 2.6 2 3-.6-3 .3-6.3.8-9z"
        fill="#f97316"
      />
    </svg>
  );
}

function Check({ on }: { on: number }) {
  return (
    <span
      className="flex h-[1.6em] w-[1.6em] shrink-0 items-center justify-center rounded-full border-[0.12em]"
      style={{
        borderColor: on > 0 ? "var(--fk-primary)" : "var(--fk-border)",
        background: on > 0 ? "var(--fk-primary)" : "transparent",
        transform: `scale(${1 + 0.18 * Math.sin(Math.min(1, on) * Math.PI)})`,
      }}
    >
      {on > 0 && (
        <svg
          viewBox="0 0 20 20"
          className="h-[1em] w-[1em]"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M5 10.5 8.5 14 15 7"
            style={{ strokeDasharray: 16, strokeDashoffset: 16 * (1 - Math.min(1, on)) }}
          />
        </svg>
      )}
    </span>
  );
}

/** Today: the streak card and the habits, each `checks[i]` 0..1 into its tick. */
export function TodayScreen({
  p,
  checks,
  streak,
}: {
  p: MobileAppProps;
  checks: number[];
  streak: number;
}) {
  return (
    <div className="absolute inset-0 flex flex-col gap-[0.9em] bg-fk-background px-[1.1em] pt-[3.2em] text-[1.15em] text-fk-foreground">
      <p className="m-0 text-[0.8em] font-semibold tracking-[0.1em] text-fk-muted uppercase">
        Today
      </p>
      <div className="flex items-center gap-[0.7em] rounded-[1em] bg-fk-surface p-[0.9em]">
        <Flame className="h-[2.4em] w-[2.4em]" />
        <div className="flex flex-col">
          <span className="text-[1.7em] leading-none font-bold tabular-nums">{streak} days</span>
          <span className="text-[0.8em] text-fk-muted">current streak</span>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col gap-[0.6em] p-0">
        {p.habits.map((h, i) => (
          <li
            key={h.name}
            className="flex items-center gap-[0.7em] rounded-[0.9em] border border-fk-border px-[0.8em] py-[0.7em]"
          >
            <Check on={checks[i] ?? 0} />
            <span className="flex flex-col">
              <span className="font-semibold">{h.name}</span>
              <span className="text-[0.8em] text-fk-muted">{h.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WeekScreen({ p, delayInFrames }: { p: MobileAppProps; delayInFrames: number }) {
  return (
    <div className="absolute inset-0 flex flex-col gap-[1em] bg-fk-background px-[1.1em] pt-[3.2em] text-[1.15em] text-fk-foreground">
      <p className="m-0 text-[0.8em] font-semibold tracking-[0.1em] text-fk-muted uppercase">
        This week
      </p>
      <p className="m-0 text-[1.5em] leading-tight font-bold">
        {p.week.reduce((n, d) => n + d.done, 0)} of {p.week.length * p.habits.length} habits done
      </p>
      <div className="mt-[1.4em] h-[11em]">
        <BarChart
          data={p.week.map((d) => ({ label: d.day, value: d.done }))}
          height="100%"
          max={p.habits.length}
          durationInFrames={36}
          delayInFrames={delayInFrames}
        />
      </div>
    </div>
  );
}
