// Compositions are also imported by the docs site for its Remotion Player previews.
export {
  CounterShowcase,
  counterShowcaseSchema,
  counterShowcaseDefaults,
  type CounterShowcaseProps,
} from "./CounterShowcase";
export {
  DemoComposition,
  demoCompositionSchema,
  remotionKit,
  type DemoCompositionProps,
} from "./DemoComposition";

export const VIDEO = { fps: 30, width: 1920, height: 1080 } as const;
export const COUNTER_SHOWCASE_FRAMES = 90;
