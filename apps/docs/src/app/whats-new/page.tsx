import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { GalleryCard } from "@/components/GalleryCard";
import { TemplateCard, templatePack } from "@/components/TemplateCard";
import { CATEGORIES, catalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const components = catalog.filter((c) => c.pack === "pack2");
const templates = TEMPLATE_META.filter((m) => templatePack(m) === "pack2");

export const metadata: Metadata = {
  title: `What's new: Pack 2, ${components.length} components and ${templates.length} templates`,
  description:
    "FrameKit Pack 2: captions, kinetic headlines, race bar charts, maps, chat and terminal mockups, camera zooms and spotlights, plus templates for audiograms, speaker announcements, feature spotlights, AI demos, app previews and launch days. All free.",
  alternates: { canonical: "/whats-new" },
};

const HIGHLIGHTS = [
  {
    title: "Captions and audio",
    text: "Word-by-word Captions from a transcript with timestamps, an AudioWaveform computed from your audio file, and an Audiogram template that puts them together.",
  },
  {
    title: "Kinetic type",
    text: "KineticHeadline slams, masks or slides words in with emphasis, and TickerMarquee loops seamlessly in any video length.",
  },
  {
    title: "Product UI that talks",
    text: "ChatConversation streams the assistant's reply, TerminalTyper runs your CLI, NotificationStack and SocialPostCard bring the feed, and DashboardMockup holds any kit chart.",
  },
  {
    title: "Camera moves",
    text: "CameraZoom tours regions of a screenshot and SpotlightMask dims all but one part. Draw the regions in the playground.",
  },
  {
    title: "Charts with a story",
    text: "RaceBarChart, FunnelChart, Leaderboard and MapPins with routes, for growth recaps and milestone videos.",
  },
];

export default function WhatsNewPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-6 py-12">
      <header className="max-w-3xl space-y-4">
        <p className="m-0 text-sm font-semibold tracking-wide text-indigo-600 uppercase">
          What&apos;s new · kit 0.2.0
        </p>
        <h1 className="m-0 text-4xl font-bold tracking-tight">
          Pack 2: {components.length} components and {templates.length} templates
        </h1>
        <p className="m-0 text-lg text-slate-600">
          Captions, kinetic type, chat and terminal mockups, camera moves and storytelling charts.
          Like everything in FrameKit they run live in React and render to MP4 with Remotion, from
          the same props, and they are free.
        </p>
        <CodeBlock
          lang="bash"
          title="Add a Pack 2 component to your project"
          code={`npx shadcn add ${SITE_URL}/r/kinetic-headline.json`}
        />
      </header>

      <section aria-labelledby="highlights" className="space-y-6">
        <h2 id="highlights" className="m-0 text-2xl font-semibold">
          Highlights
        </h2>
        <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((h) => (
            <li key={h.title} className="space-y-1 rounded-xl border border-slate-200 p-5">
              <h3 className="m-0 text-base font-semibold">{h.title}</h3>
              <p className="m-0 text-sm text-slate-600">{h.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="new-templates" className="space-y-6">
        <h2 id="new-templates" className="m-0 text-2xl font-semibold">
          New templates
        </h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {templates.map((m, i) => (
            <TemplateCard key={m.slug} meta={m} priority={i < 2} />
          ))}
        </div>
      </section>

      <section aria-labelledby="new-components" className="space-y-10">
        <h2 id="new-components" className="m-0 text-2xl font-semibold">
          New components
        </h2>
        {CATEGORIES.map((category) => {
          const items = components.filter((c) => c.category === category);
          if (items.length === 0) return null;
          return (
            <section key={category} className="space-y-4">
              <h3 className="m-0 text-lg font-semibold text-slate-700">{category}</h3>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((entry) => (
                  <GalleryCard key={entry.slug} entry={entry} headingLevel={4} />
                ))}
              </div>
            </section>
          );
        })}
      </section>

      <section aria-labelledby="upgrading" className="max-w-3xl space-y-3">
        <h2 id="upgrading" className="m-0 text-2xl font-semibold">
          Upgrading
        </h2>
        <p className="m-0 text-slate-600">
          Nothing changes for the components you already have. Pack 2 adds components; it does not
          rename or remove any. Add the new ones with <code>npx shadcn add</code>, or update the{" "}
          <code>@framekit/kit</code> package to 0.2.0. Try them first in the{" "}
          <Link href="/playground" className="font-semibold text-indigo-600">
            playground
          </Link>
          , where the Pack 2 filter shows only the new items.
        </p>
      </section>
    </main>
  );
}
