import { makeKit, type DemoKit } from "@framekit/studio/demos";
import * as W from "@framekit/kit/web";

/** Web adapters as a demo kit: the docs run every demo live with these. */
export const webKit: DemoKit = makeKit((n) => W[n]);
