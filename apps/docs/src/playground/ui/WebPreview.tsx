"use client";

// The web half: the component's web adapter, live, on the same 1280×720 stage as the video.
// Animations start on load (not on scroll) and restart with the Replay button. The adapters
// already honor prefers-reduced-motion by showing the final state.
import type { ThemePresetName } from "@framekit/kit/theme";
import { ThemeProvider } from "@framekit/kit/theme";
import { webTiming, type AnyTiming, type DemoKit, type DemoTiming } from "@framekit/studio/demos";
import { renderProps } from "@framekit/studio/props";
import { use } from "react";
import { ScaledStage } from "@/components/ScaledStage";
import { getItem, type ComponentItem } from "../catalog";
import { splitTiming } from "../form";
import { loadOnce } from "../load";
import type { Values } from "../values";

const browserFrame = getItem("browser-frame") as ComponentItem;

export function WebPreview({
  item,
  values,
  theme,
  speed,
}: {
  item: ComponentItem;
  values: Values;
  theme: ThemePresetName;
  speed: number;
}) {
  const Component = use(loadOnce(`web:${item.name}`, item.loadWeb));
  const Browser =
    item.frame === "browser" ? use(loadOnce("web:BrowserFrame", browserFrame.loadWeb)) : undefined;
  const K = { BrowserFrame: Browser, [item.name]: Component } as unknown as DemoKit;
  const { props, timing } = splitTiming(values);
  const t: DemoTiming = (duration, delay = 0) =>
    ({ ...webTiming(duration / speed, delay / speed), trigger: "load" }) as AnyTiming;

  return (
    <ScaledStage width={item.sizes[0]!.width} height={item.sizes[0]!.height}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {renderProps({ name: item.name, K, t, values: props, timing })}
      </ThemeProvider>
    </ScaledStage>
  );
}
