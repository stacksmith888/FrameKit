"use client";

import { ThemeProvider, type ThemePresetName } from "@framekit/kit/web";
import { DEMO_STAGE, demoBySlug, webTiming } from "@framekit/studio/demos";
import { webKit } from "@/lib/kits";
import { ScaledStage } from "./ScaledStage";

/** A component demo running live with the web adapters, on the shared 1280×720 stage. */
export function WebDemo({ slug, theme }: { slug: string; theme: ThemePresetName }) {
  const demo = demoBySlug[slug];
  if (!demo) return null;
  return (
    <ScaledStage width={DEMO_STAGE.width} height={DEMO_STAGE.height}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {demo.render({ K: webKit, t: webTiming })}
      </ThemeProvider>
    </ScaledStage>
  );
}
