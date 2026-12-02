import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AccessProvider } from "@/playground/access";
import { Playground } from "@/playground/ui/Playground";

export const metadata: Metadata = {
  title: "Playground: edit animated React and Remotion components live",
  description:
    "Pick any FrameKit component or video template, edit its props, and watch it animate on the web and in the Remotion Player side by side.",
  alternates: { canonical: "/playground" },
};

function Loading() {
  return <div className="min-h-[calc(100dvh-57px)]" aria-busy="true" />;
}

export default async function PlaygroundPage() {
  // Rendered per request, so the HTML already holds the item in ?item= / ?s= (the preview,
  // controls and catalog), instead of an empty shell that only fills in once all the JavaScript
  // has run. That first paint is what slow phones wait on.
  await connection();
  return (
    <AccessProvider>
      <Suspense fallback={<Loading />}>
        <Playground />
      </Suspense>
    </AccessProvider>
  );
}
