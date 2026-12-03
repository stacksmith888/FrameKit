"use client";

import { ThemeProvider, type ThemePresetName } from "@framekit/kit/theme";
import { DEMO_STAGE, demoBySlug } from "@framekit/studio/demos";
import { viewKit } from "@/lib/viewKit";

export function ViewStage({
  slug,
  progress,
  theme,
}: {
  slug: string;
  progress: number;
  theme: ThemePresetName;
}) {
  const demo = demoBySlug[slug]!;
  return (
    <div data-testid="view" style={{ width: DEMO_STAGE.width, height: DEMO_STAGE.height }}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {demo.render({ K: viewKit(progress), t: () => ({}) })}
      </ThemeProvider>
    </div>
  );
}
