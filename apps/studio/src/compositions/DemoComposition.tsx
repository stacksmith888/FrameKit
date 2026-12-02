import * as R from "@framekit/kit/remotion";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { z } from "zod";
import { demoBySlug } from "../demos/specs";
import { frameTiming, makeKit, type DemoKit } from "../demos/types";

/** Remotion adapters as a demo kit. */
export const remotionKit: DemoKit = makeKit((n) => R[n]);

export const demoCompositionSchema = z.object({
  slug: z.string(),
  theme: z.enum(R.presetNames as [R.ThemePresetName, ...R.ThemePresetName[]]),
});

export type DemoCompositionProps = z.infer<typeof demoCompositionSchema>;

/** Renders one component demo on a themed stage with the Remotion adapters. */
export function DemoComposition({ slug, theme }: DemoCompositionProps) {
  const { fps } = useVideoConfig();
  const demo = demoBySlug[slug];
  return (
    <AbsoluteFill>
      <R.ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {demo ? demo.render({ K: remotionKit, t: frameTiming(fps) }) : `Unknown demo: ${slug}`}
      </R.ThemeProvider>
    </AbsoluteFill>
  );
}
