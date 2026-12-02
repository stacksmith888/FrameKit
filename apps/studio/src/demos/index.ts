// Mode-independent demo specs. Importing this never pulls in a kit entry point.
export { demos, demoBySlug } from "./specs";
export {
  DEMO_STAGE,
  webTiming,
  frameTiming,
  makeKit,
  KIT_COMPONENTS,
  type Demo,
  type DemoKit,
  type DemoTiming,
  type DemoContext,
  type AnyTiming,
} from "./types";
