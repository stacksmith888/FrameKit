// Every example's module, by id, for the Remotion studio and the scripts. The docs site loads
// them one at a time instead (loaders.ts), so a page only downloads the example it shows.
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
};

export * from "./catalog";
export type { ExampleModule } from "./types";
