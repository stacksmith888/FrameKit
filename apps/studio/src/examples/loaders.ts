// Loads one example's module on demand (the docs site's Player). Keep in step with index.ts:
// the catalog test checks every example has a loader.
import type { ExampleModule } from "./types";

type Loader = () => Promise<ExampleModule>;
const pick =
  (load: () => Promise<{ example: unknown }>): Loader =>
  () =>
    load().then((m) => m.example as ExampleModule);

export const EXAMPLE_LOADERS: Record<string, Loader> = {
  "channel-intro": pick(() => import("./motion-graphics/channel-intro")),
  "kinetic-quote": pick(() => import("./motion-graphics/kinetic-quote")),
  "interview-lower-thirds": pick(() => import("./motion-graphics/interview-lower-thirds")),
  "event-countdown": pick(() => import("./motion-graphics/event-countdown")),
  "race-bar-languages": pick(() => import("./data-viz/race-bar-languages")),
  "spreadsheet-kpis": pick(() => import("./data-viz/spreadsheet-kpis")),
  "users-map": pick(() => import("./data-viz/users-map")),
  "live-weather-api": pick(() => import("./data-viz/live-weather-api")),
  "saas-launch": pick(() => import("./product-demos/saas-launch")),
  "screen-recording-explainer": pick(() => import("./product-demos/screen-recording-explainer")),
  "ai-assistant-demo": pick(() => import("./product-demos/ai-assistant-demo")),
  "mobile-app-preview": pick(() => import("./product-demos/mobile-app-preview")),
  "captions-word-by-word": pick(() => import("./social-captions/captions-word-by-word")),
  "captions-char-by-char": pick(() => import("./social-captions/captions-char-by-char")),
  "tips-listicle": pick(() => import("./social-captions/tips-listicle")),
  "podcast-audiogram": pick(() => import("./social-captions/podcast-audiogram")),
  "year-in-review-batch": pick(() => import("./personalized/year-in-review-batch")),
  "city-ad-variants": pick(() => import("./personalized/city-ad-variants")),
};
