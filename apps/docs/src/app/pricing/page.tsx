import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { PricingTable } from "@/components/Pricing";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "FrameKit is free for 6 components (MIT). Personal $79, Pro $149 with video templates, Team $349 for up to 10 developers.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-6 py-12">
      <header className="max-w-2xl space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="m-0 text-lg text-slate-600">
          Start with six free components. Upgrade for all 24, the video templates, or the whole
          team.
        </p>
      </header>
      <PricingTable />
      <section className="space-y-4" aria-labelledby="pro-access">
        <h2 id="pro-access" className="m-0 text-2xl font-semibold">
          How you get Pro
        </h2>
        <p className="m-0 max-w-2xl text-slate-600">
          After checkout you get an invite to the private FrameKit GitHub repository, which holds
          the source of every component and template and the Pro shadcn registry. Invites are sent
          by hand after each purchase.
        </p>
      </section>
      <section className="space-y-4" aria-labelledby="pricing-faq">
        <h2 id="pricing-faq" className="m-0 text-2xl font-semibold">
          Questions
        </h2>
        <FaqList />
      </section>
      <section className="space-y-4" aria-labelledby="pricing-waitlist">
        <h2 id="pricing-waitlist" className="m-0 text-2xl font-semibold">
          Not ready yet?
        </h2>
        <p className="m-0 text-slate-600">Get an email when new components and templates ship.</p>
        <WaitlistForm source="pricing" />
      </section>
    </main>
  );
}
