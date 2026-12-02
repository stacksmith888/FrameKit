import type { Metadata } from "next";
import Link from "next/link";
import { TrackOnMount } from "@/components/Analytics";
import { CheckoutNotice } from "@/components/CheckoutNotice";
import { FaqList } from "@/components/FaqList";
import { PricingTable } from "@/components/Pricing";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "FrameKit is free for 6 components (MIT). Personal $79, Pro $149 with video templates, Team $349 for up to 10 developers.",
  alternates: { canonical: "/pricing" },
};

const LICENSE_SUMMARY = [
  "One-time payment, no subscription.",
  "Unlimited personal and client projects; what you build belongs to you or your client.",
  "Seats are per developer: 1 on Personal and Pro, up to 10 on Team.",
  "Don't resell or redistribute FrameKit itself as a kit, template pack or library.",
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-6 py-12">
      <TrackOnMount event="pricing_view" />
      <header className="max-w-2xl space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="m-0 text-lg text-slate-600">
          Start with six free components. Upgrade for all 24, the video templates, or the whole
          team. Discount codes can be entered at checkout.
        </p>
      </header>
      <section id="plans" className="scroll-mt-20 space-y-4" aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="sr-only">
          Plans
        </h2>
        <CheckoutNotice />
        <PricingTable />
      </section>
      <section className="space-y-4" aria-labelledby="license-summary">
        <h2 id="license-summary" className="m-0 text-2xl font-semibold">
          License in short
        </h2>
        <ul className="m-0 max-w-2xl list-disc space-y-1 pl-5 text-slate-600">
          {LICENSE_SUMMARY.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="m-0 text-sm text-slate-600">
          The full text is on the{" "}
          <Link href="/license" className="underline">
            license page
          </Link>
          .
        </p>
      </section>
      <section className="space-y-4" aria-labelledby="pro-access">
        <h2 id="pro-access" className="m-0 text-2xl font-semibold">
          How you get Pro
        </h2>
        <ol className="m-0 max-w-2xl list-decimal space-y-1 pl-5 text-slate-600">
          <li>Pay through our merchant of record, Polar, which handles tax and receipts.</li>
          <li>
            Your license key arrives by email within a minute. Add it to your environment and
            install Pro components with the shadcn CLI, as the{" "}
            <Link href="/install-pro" className="underline">
              setup guide
            </Link>{" "}
            shows.
          </li>
          <li>
            On Pro and Team, add your GitHub username on your account page to get the private
            repository, and download the templates as a zip.
          </li>
        </ol>
      </section>
      <section className="space-y-4" aria-labelledby="pricing-faq">
        <h2 id="pricing-faq" className="m-0 text-2xl font-semibold">
          Questions
        </h2>
        <FaqList />
      </section>
      <section className="space-y-4" aria-labelledby="pricing-updates">
        <h2 id="pricing-updates" className="m-0 text-2xl font-semibold">
          Not ready yet?
        </h2>
        <p className="m-0 text-slate-600">Get an email when new components and templates ship.</p>
        <WaitlistForm source="pricing" />
      </section>
    </main>
  );
}
