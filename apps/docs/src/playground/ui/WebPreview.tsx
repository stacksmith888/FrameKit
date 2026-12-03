"use client";

// The web half: the component's web adapter, live, on the same 1280×720 stage as the video.
// Animations start on load (not on scroll) and restart with the Replay button. The adapters
// already honor prefers-reduced-motion by showing the final state. The adapter comes with the
// loaded item (catalog.ts), so this renders at once, without suspending. With `settled`, it shows
// the finished state instead of animating (on the server too).
import type { ThemePresetName } from "@framekit/kit/theme";
import { ThemeProvider } from "@framekit/kit/theme";
import { webTiming, type AnyTiming, type DemoKit, type DemoTiming } from "@framekit/studio/demos";
import { renderProps } from "@framekit/studio/props";
import { ScaledStage } from "@/components/ScaledStage";
import type { ComponentItem } from "../catalog";
import { splitTiming } from "../starting";
import type { Values } from "../values";

export function WebPreview({
  item,
  values,
  theme,
  speed,
  settled,
}: {
  item: ComponentItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
  settled: boolean;
}) {
  const K = { BrowserFrame: item.webFrame, [item.name]: item.web } as unknown as DemoKit;
  const { props, timing } = splitTiming(values);
  const t: DemoTiming = (duration, delay = 0) =>
    (settled
      ? { durationMs: 0, delayMs: 0, trigger: "load" }
      : { ...webTiming(duration / speed, delay / speed), trigger: "load" }) as AnyTiming;

  return (
    <ScaledStage width={item.sizes[0]!.width} height={item.sizes[0]!.height}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {renderProps({ name: item.name, spec: item.spec, K, t, values: props, timing })}
      </ThemeProvider>
    </ScaledStage>
  );
}
