// TODO: review before launch (draft license summary; see LAUNCH_CHECKLIST.md).
import type { Metadata } from "next";
import { LicenseBox } from "@/components/Pricing";

export const metadata: Metadata = {
  title: "License",
  description:
    "The FrameKit license in plain language: unlimited personal and client projects, you own what you make, no reselling the kit.",
  alternates: { canonical: "/license" },
};

function Item({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="m-0 text-xl font-semibold">{title}</h2>
      <div className="space-y-2 text-slate-700">{children}</div>
    </section>
  );
}

export default function LicensePage() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
      {/* TODO: review before launch. Remove this notice once the text is approved. */}
      <p
        role="note"
        className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
      >
        Draft. TODO: review before launch.
      </p>
      <header className="space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">License</h1>
        <p className="m-0 text-lg text-slate-600">
          The short version of what you can and can&apos;t do with FrameKit.
        </p>
      </header>

      <Item title="Free components">
        <p className="m-0">
          The six free components (AnimatedCounter, BarChart, WordReveal, Typewriter, BrowserFrame
          and StaggerList) are MIT licensed. Use, change and share them, including in commercial
          work, as long as you keep the license notice.
        </p>
      </Item>

      <Item title="What a paid license lets you do">
        <ul className="m-0 list-disc space-y-1 pl-5">
          <li>Use FrameKit in unlimited personal projects.</li>
          <li>Use FrameKit in unlimited client projects, including paid work.</li>
          <li>Change the code however you like.</li>
          <li>
            Ship it inside your websites and apps, and render it into videos, for yourself or your
            clients.
          </li>
        </ul>
      </Item>

      <Item title="What you make is yours">
        <p className="m-0">
          Videos, websites, apps and other outputs you create with FrameKit belong to you (or to
          your client, if you made them for one).
        </p>
      </Item>

      <Item title="What you can't do">
        <p className="m-0">
          You can&apos;t resell or redistribute FrameKit itself, changed or not, as a component kit,
          UI library, template pack or similar product, and you can&apos;t publish the paid source
          code where others can download it. Building a product that competes with FrameKit by
          repackaging it is not allowed.
        </p>
      </Item>

      <Item title="Who is covered">
        <p className="m-0">
          Personal and Pro licenses cover one developer. Team covers up to 10 developers at one
          company. Clients you deliver work to don&apos;t need their own license to use the result.
        </p>
      </Item>

      <Item title="Remotion">
        <LicenseBox />
        <p className="m-0">
          A FrameKit license does not include a Remotion license. The web components don&apos;t use
          Remotion at all.
        </p>
      </Item>
    </main>
  );
}
