import "./index.css";
import { Composition } from "remotion";
import {
  COUNTER_SHOWCASE_FRAMES,
  CounterShowcase,
  VIDEO,
  counterShowcaseDefaults,
  counterShowcaseSchema,
} from "./compositions";
import { loadFrameKitFonts } from "./fonts";

loadFrameKitFonts();

export function RemotionRoot() {
  return (
    <Composition
      id="CounterShowcase"
      component={CounterShowcase}
      schema={counterShowcaseSchema}
      defaultProps={counterShowcaseDefaults}
      durationInFrames={COUNTER_SHOWCASE_FRAMES}
      {...VIDEO}
    />
  );
}
