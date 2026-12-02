import { Counter, ThemeProvider, type ThemePresetName } from "@framekit/kit/web";
import { COUNTER_SHOWCASE_DEFAULTS as d } from "@framekit/studio/compositions/defaults";

/**
 * The web twin of the studio's CounterShowcase composition. Sizes use container-query units
 * (1cqw = 1/100 of the scene width), so it matches the 1920px video layout at any width.
 * Timing mirrors the video: 0.3 s delay, 2 s count.
 */
export function CounterScene({ theme }: { theme: ThemePresetName }) {
  return (
    <div className="@container aspect-video w-full overflow-hidden rounded-xl border border-slate-200">
      <ThemeProvider
        theme={theme}
        className="flex h-full w-full flex-col items-center justify-center gap-[1.25cqw]"
      >
        <div className="text-[2.5cqw] font-medium text-fk-muted">{d.label}</div>
        <Counter
          from={d.from}
          to={d.to}
          prefix={d.prefix}
          suffix={d.suffix}
          delayMs={300}
          durationMs={2000}
          className="text-[11.46cqw] leading-none font-bold tracking-tight text-fk-foreground"
        />
        <div className="h-[0.625cqw] w-[25cqw] rounded-full bg-fk-primary" />
      </ThemeProvider>
    </div>
  );
}
