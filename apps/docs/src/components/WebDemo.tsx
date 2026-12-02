"use client";

import { ThemeProvider, type ThemePresetName } from "@framekit/kit/web";
import { DEMO_STAGE, demoBySlug, webTiming, type DemoTiming } from "@framekit/studio/demos";
import { webKit } from "@/lib/kits";
import { ScaledStage } from "./ScaledStage";

/** Zero-length timing: every component renders its final state straight away. */
const settledTiming: DemoTiming = () => ({ durationMs: 0, delayMs: 0 });

/**
 * A component demo running live with the web adapters, on the shared 1280×720 stage.
 * With `settled`, it shows the finished state instead of animating.
 */
export function WebDemo({
  slug,
  theme,
  settled = false,
}: {
  slug: string;
  theme: ThemePresetName;
  settled?: boolean;
}) {
  const demo = demoBySlug[slug];
  if (!demo) return null;
  return (
    <ScaledStage width={DEMO_STAGE.width} height={DEMO_STAGE.height}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {demo.render({ K: webKit, t: settled ? settledTiming : webTiming })}
      </ThemeProvider>
    </ScaledStage>
  );
}
