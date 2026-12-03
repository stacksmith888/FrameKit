import type { Metadata } from "next";
import { AccessProvider } from "@/playground/access";
import { playgroundStart } from "@/playground/start";
import { Playground } from "@/playground/ui/Playground";
import { STAGE_SCRIPT } from "@/components/stage-script";
import { EARLY_EVENTS_SCRIPT } from "@/playground/ui/early-events";

export const metadata: Metadata = {
  title: "Playground: edit animated React and Remotion components live",
  description:
    "Pick any FrameKit component or video template, edit its props, and watch it animate on the web and in the Remotion Player side by side.",
  alternates: { canonical: "/playground" },
};

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Rendered per request, so the HTML already holds the item in ?item= / ?s= (the preview,
  // controls and catalog), instead of an empty shell that only fills in once all the JavaScript
  // has run. That first paint is what slow phones wait on.
  //
  // No Suspense boundary around it, on purpose: React streams a large boundary (over ~12.8 kB of
  // HTML, which the playground is) as a fallback first and swaps the content in later, with
  // reveals throttled; the playground would paint hundreds of milliseconds after the HTML
  // arrived (seconds on a slow phone). In the shell it paints with the first bytes. The server
  // waits for the item's definition (Playground suspends on it), which is already loaded after
  // the first request.
  //
  // The server also works out where the page starts (the item, a share link's edits) and sends
  // it as plain data, so the browser hydrates without the item's schema (see start.ts).
  const start = await playgroundStart(await searchParams);
  return (
    <>
      {/* Records clicks and keys on the not-yet-live parts before the page hydrates. */}
      <script dangerouslySetInnerHTML={{ __html: EARLY_EVENTS_SCRIPT }} />
      <AccessProvider>
        <Playground start={start} />
      </AccessProvider>
      {/* Sizes the static web preview's stage, which waits for React otherwise. */}
      <script dangerouslySetInnerHTML={{ __html: STAGE_SCRIPT }} />
    </>
  );
}
