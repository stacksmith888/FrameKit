// The kit's views as a demo kit, drawn at a fixed progress (1: the finished state). Views are
// plain components with no animation code, so this runs on the server too: a demo drawn with
// it is plain HTML (see components/DemoStill.tsx).
import * as V from "@framekit/kit/views";
import { makeKit, type AnyTiming, type DemoKit } from "@framekit/studio/demos";
import type { ComponentType } from "react";

/** Wraps a View so it ignores timing props and draws a fixed progress. */
function at<P extends { progress: number }>(View: ComponentType<P>, progress: number) {
  function Fixed(props: Omit<P, "progress"> & AnyTiming) {
    const { durationMs: _a, delayMs: _b, durationInFrames: _c, delayInFrames: _d, ...rest } = props;
    return <View {...(rest as unknown as P)} progress={progress} />;
  }
  return Fixed;
}

export function viewKit(progress: number): DemoKit {
  return makeKit((n) => at(V[`${n}View`] as ComponentType<{ progress: number }>, progress));
}
