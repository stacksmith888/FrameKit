// Every example's module, by id, for the Remotion studio and the scripts. The docs site loads
// them one at a time instead (loaders.ts), so a page only downloads the example it shows.
import { example as liveWeatherApi } from "./data-viz/live-weather-api";
import { example as raceBarLanguages } from "./data-viz/race-bar-languages";
import { example as spreadsheetKpis } from "./data-viz/spreadsheet-kpis";
import { example as usersMap } from "./data-viz/users-map";
import { example as aiAssistantDemo } from "./product-demos/ai-assistant-demo";
import { example as mobileAppPreview } from "./product-demos/mobile-app-preview";
import { example as saasLaunch } from "./product-demos/saas-launch";
import { example as screenRecordingExplainer } from "./product-demos/screen-recording-explainer";
import { example as captionsCharByChar } from "./social-captions/captions-char-by-char";
import { example as captionsWordByWord } from "./social-captions/captions-word-by-word";
import { example as podcastAudiogram } from "./social-captions/podcast-audiogram";
import { example as tipsListicle } from "./social-captions/tips-listicle";
import { example as cityAdVariants } from "./personalized/city-ad-variants";
import { example as yearInReviewBatch } from "./personalized/year-in-review-batch";
import { example as channelIntro } from "./motion-graphics/channel-intro";
import { example as eventCountdown } from "./motion-graphics/event-countdown";
import { example as interviewLowerThirds } from "./motion-graphics/interview-lower-thirds";
import { example as kineticQuote } from "./motion-graphics/kinetic-quote";
import type { ExampleModule } from "./types";

export const EXAMPLE_MODULES: Record<string, ExampleModule> = {
  "channel-intro": channelIntro as unknown as ExampleModule,
  "kinetic-quote": kineticQuote as unknown as ExampleModule,
  "interview-lower-thirds": interviewLowerThirds as unknown as ExampleModule,
  "event-countdown": eventCountdown as unknown as ExampleModule,
  "race-bar-languages": raceBarLanguages as unknown as ExampleModule,
  "spreadsheet-kpis": spreadsheetKpis as unknown as ExampleModule,
  "users-map": usersMap as unknown as ExampleModule,
  "live-weather-api": liveWeatherApi as unknown as ExampleModule,
  "saas-launch": saasLaunch as unknown as ExampleModule,
  "screen-recording-explainer": screenRecordingExplainer as unknown as ExampleModule,
  "ai-assistant-demo": aiAssistantDemo as unknown as ExampleModule,
  "mobile-app-preview": mobileAppPreview as unknown as ExampleModule,
  "captions-word-by-word": captionsWordByWord as unknown as ExampleModule,
  "captions-char-by-char": captionsCharByChar as unknown as ExampleModule,
  "tips-listicle": tipsListicle as unknown as ExampleModule,
  "podcast-audiogram": podcastAudiogram as unknown as ExampleModule,
  "year-in-review-batch": yearInReviewBatch as unknown as ExampleModule,
  "city-ad-variants": cityAdVariants as unknown as ExampleModule,
};

export * from "./catalog";
export type { ExampleModule } from "./types";
