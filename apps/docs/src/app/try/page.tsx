import type { Metadata } from "next";
import Link from "next/link";
import { TryChangelog } from "@/components/try/TryChangelog";

export const metadata: Metadata = {
  title: "Try it: your release notes as a video",
  description:
    "Enter a public GitHub repository and watch its latest release notes play as an animated changelog video.",
  alternates: { canonical: "/try" },
};

export default function TryPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-10 px-6 py-12">
      <header className="max-w-3xl space-y-3">
        <p className="m-0 text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          FrameKit Automation
        </p>
        <h1 className="m-0 text-4xl font-bold tracking-tight">Your release notes, as a video</h1>
        <p className="m-0 text-lg text-slate-600">
          Enter a public GitHub repository: its latest release becomes the{" "}
          <Link href="/templates/changelog" className="font-semibold text-indigo-600">
            Changelog template
          </Link>
          , right here in your browser. The release is read from GitHub by your browser; nothing
          about it is sent to FrameKit.
        </p>
      </header>
      <TryChangelog />
    </main>
  );
}
