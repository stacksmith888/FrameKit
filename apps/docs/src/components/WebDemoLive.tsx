"use client";
// A component demo running live with the web adapters. Loaded on demand by ComponentDemo (default
// export for React.lazy), when the visitor plays it: until then the page shows the finished
// state as server HTML (DemoStill). Each component's adapter is its own chunk, so a demo loads
// only the components it uses.
import { demoBySlug, makeKit, webTiming } from "@framekit/studio/demos";
import { lazy } from "react";
import { WEB_LOADERS } from "@/playground/loaders";

const lazyKit = makeKit((name) => lazy(() => WEB_LOADERS[name]().then((c) => ({ default: c }))));

export default function WebDemoLive({ slug }: { slug: string }) {
  const demo = demoBySlug[slug];
  return demo ? demo.render({ K: lazyKit, t: webTiming }) : null;
}
