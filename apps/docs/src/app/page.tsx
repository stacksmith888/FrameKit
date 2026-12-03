import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import { PAID_PLANS } from "@/lib/plans";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { CounterDemo } from "@/components/CounterDemo";
import { FaqList } from "@/components/FaqList";
import { GalleryCard } from "@/components/GalleryCard";
import { HeroVisual } from "@/components/HeroVisual";
import { PricingTable } from "@/components/Pricing";
import { TemplateCard } from "@/components/TemplateCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { catalog, catalogBySlug } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

const FEATURED = [
  "counter",
  "bar-chart",
  "kinetic-headline",
  "captions",
  "chat-conversation",
  "camera-zoom",
  "race-bar-chart",
  "browser-frame",
  "logo-reveal",
];

/** Templates shown on the home page; the rest are one click away. */
const FEATURED_TEMPLATES = ["product-launch", "launch-day-kit", "ai-product-demo", "stats-recap"];

const pack2 = {
  components: catalog.filter((c) => c.pack === "pack2").length,
  templates: TEMPLATE_META.filter((m) => "pack" in m && m.pack === "pack2").length,
};

const usage = `// Web: animates when scrolled into view
import { Counter } from "@framekit/kit/web";
<Counter from={0} to={128400} prefix="$" durationMs={2000} />

// Video: progress comes from the current frame
import { Counter } from "@framekit/kit/remotion";
<Counter from={0} to={128400} prefix="$" durationInFrames={60} />`;

function Section({
  id,
  title,
  intro,
  children,
}: {
  id?: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="fk-below-fold scroll-mt-20 space-y-8"
      aria-labelledby={`${id ?? title}-title`}
    >
      <header className="max-w-2xl space-y-2">
        <h2 id={`${id ?? title}-title`} className="m-0 text-3xl font-bold tracking-tight">
          {title}
        </h2>
        {intro && <p className="m-0 text-lg text-slate-600">{intro}</p>}
      </header>
      {children}
    </section>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl space-y-28 px-6 py-16">
      <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div className="min-w-0 space-y-6">
          <p className="m-0 text-sm font-semibold tracking-wide text-indigo-600 uppercase">
            React components · Remotion videos
          </p>
          <h1 className="m-0 text-5xl leading-[1.05] font-bold tracking-tight">
            Animated components for your site and your videos
          </h1>
          <p className="m-0 text-lg text-slate-600">
            Charts, counters, text effects and product mockups for SaaS. Every component animates
            live in your React app and renders to MP4 with Remotion, from the same code and props.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/components"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
            >
              Browse {catalog.length} components
            </Link>
            <Link
              href="/playground"
              className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold hover:bg-slate-50"
            >
              Open the playground
            </Link>
            <Link
              href="/examples"
              className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold hover:bg-slate-50"
            >
              See examples
            </Link>
          </div>
          <p className="m-0 text-sm text-slate-600">
            New: Pack 2 adds {pack2.components} components and {pack2.templates} templates:
            captions, kinetic type, chat and terminal mockups, camera moves.{" "}
            <Link href="/whats-new" className="font-semibold text-indigo-600">
              What&apos;s new →
            </Link>
          </p>
          <p className="m-0 text-sm text-slate-600">
            Turn every GitHub release into a changelog video.{" "}
            <Link href="/try" className="font-semibold text-indigo-600">
              Try it with your repository →
            </Link>
          </p>
          <CodeBlock
            lang="bash"
            title={`All ${catalog.length} components and every template are free`}
            code={`npx shadcn add ${SITE_URL}/r/counter.json`}
          />
        </div>
        <HeroVisual />
      </section>

      <Section
        title="One component. Web and video."
        intro="The same AnimatedCounter, with the same props and theme: live on the left, rendered frame by frame by Remotion on the right."
      >
        <CounterDemo />
        <CodeBlock lang="tsx" code={usage} />
      </Section>

      <Section
        title="Components"
        intro="Data and charts, text and titles, product UI mockups, layout and transitions, and brand elements."
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((slug) => (
            <GalleryCard key={slug} entry={catalogBySlug[slug]!} />
          ))}
        </div>
        <Link href="/components" className="inline-block font-semibold text-indigo-600">
          See all {catalog.length} components →
        </Link>
      </Section>

      <Section
        title="Video templates"
        intro={`${TEMPLATE_META.length} ready-made videos built from the kit. Fill in one typed props object and render vertical, square and landscape MP4s.`}
      >
        <div className="grid gap-6 sm:grid-cols-2">
          {FEATURED_TEMPLATES.map((slug) => TEMPLATE_META.find((m) => m.slug === slug)!).map(
            (m) => (
              <TemplateCard key={m.slug} meta={m} />
            ),
          )}
        </div>
        <Link href="/templates" className="inline-block font-semibold text-indigo-600">
          See all {TEMPLATE_META.length} templates →
        </Link>
      </Section>

      {PAID_PLANS && (
        <Section id="pricing" title="Pricing">
          <PricingTable />
        </Section>
      )}

      <Section id="faq" title="Questions">
        <FaqList />
      </Section>

      <Section
        id="waitlist"
        title="Get updates"
        intro="An email when new components and templates ship. No spam, unsubscribe any time."
      >
        <WaitlistForm source="home" />
      </Section>
    </main>
  );
}
