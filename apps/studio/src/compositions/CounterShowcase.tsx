import { Counter, ThemeProvider, presetNames, useSeconds } from "@framekit/kit/remotion";
import { AbsoluteFill } from "remotion";
import { z } from "zod";

export const counterShowcaseSchema = z.object({
  theme: z.enum(presetNames as [string, ...string[]]),
  label: z.string(),
  from: z.number(),
  to: z.number(),
  prefix: z.string(),
  suffix: z.string(),
});

export type CounterShowcaseProps = z.infer<typeof counterShowcaseSchema>;

export const counterShowcaseDefaults: CounterShowcaseProps = {
  theme: "dark",
  label: "Monthly recurring revenue",
  from: 0,
  to: 128400,
  prefix: "$",
  suffix: "",
};

/** Phase 1 demo: one AnimatedCounter, centered, themed. */
export function CounterShowcase({ theme, label, from, to, prefix, suffix }: CounterShowcaseProps) {
  const s = useSeconds();
  return (
    <AbsoluteFill>
      <ThemeProvider
        theme={theme as (typeof presetNames)[number]}
        className="flex h-full w-full flex-col items-center justify-center gap-6"
      >
        <div className="text-[48px] font-medium text-fk-muted">{label}</div>
        <Counter
          from={from}
          to={to}
          prefix={prefix}
          suffix={suffix}
          delayInFrames={s(0.3)}
          durationInFrames={s(2)}
          className="text-[220px] leading-none font-bold tracking-tight text-fk-foreground"
        />
        <div className="h-3 w-[480px] rounded-full bg-fk-primary" />
      </ThemeProvider>
    </AbsoluteFill>
  );
}
