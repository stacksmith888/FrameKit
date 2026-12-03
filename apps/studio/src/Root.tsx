import "./index.css";
import { Composition, Folder } from "remotion";
import {
  COUNTER_SHOWCASE_FRAMES,
  CounterShowcase,
  DemoComposition,
  VIDEO,
  counterShowcaseDefaults,
  counterShowcaseSchema,
  demoCompositionSchema,
} from "./compositions";
import { DEMO_STAGE, demos } from "./demos";
import { ExampleCompositions } from "./examples/ExampleCompositions";
import { loadFrameKitFonts } from "./fonts";
import { PropsCompositions } from "./props/PropsCompositions";
import { TemplateCompositions } from "./templates";

loadFrameKitFonts();

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="CounterShowcase"
        component={CounterShowcase}
        schema={counterShowcaseSchema}
        defaultProps={counterShowcaseDefaults}
        durationInFrames={COUNTER_SHOWCASE_FRAMES}
        {...VIDEO}
      />
      <Folder name="Components">
        {demos.map((demo) => (
          <Composition
            key={demo.slug}
            id={demo.component}
            component={DemoComposition}
            schema={demoCompositionSchema}
            defaultProps={{ slug: demo.slug, theme: "dark" as const }}
            durationInFrames={demo.durationInFrames}
            {...DEMO_STAGE}
          />
        ))}
      </Folder>
      <PropsCompositions />
      <TemplateCompositions />
      <ExampleCompositions />
    </>
  );
}
