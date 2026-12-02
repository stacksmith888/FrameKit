// TODO: review before launch (draft terms of sale and use).
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for buying FrameKit and using this site.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      intro="The terms for buying FrameKit licenses and using this site, the private registry and your account."
    >
      <Section title="Who you buy from">
        <p className="m-0">
          Purchases are processed by Polar, our merchant of record, which handles payment, sales tax
          and VAT, invoices and refunds. The FrameKit license itself is granted by {LEGAL.owner}.
        </p>
      </Section>

      <Section title="What you get">
        <p className="m-0">
          A license for the plan you choose, a license key by email, access to the private component
          registry, and on Pro and Team the templates and read access to the private GitHub
          repository. What you may do with FrameKit is set out in the{" "}
          <Link href="/license" className="underline">
            license
          </Link>
          . Prices are one-time payments, shown in US dollars before tax.
        </p>
      </Section>

      <Section title="Your license key and account">
        <p className="m-0">
          Keep your license key private, like a password. Don&apos;t share it outside the people
          your plan covers. If it leaks, replace it from your account. We may suspend a key that is
          shared publicly or used far beyond the plan.
        </p>
      </Section>

      <Section title="Refunds">
        <p className="m-0">
          See the{" "}
          <Link href="/refunds" className="underline">
            refund policy
          </Link>
          . A refund or chargeback ends the license.
        </p>
      </Section>

      <Section title="Availability">
        <p className="m-0">
          We aim to keep the registry, downloads and account available, but they may be interrupted
          for maintenance or reasons outside our control. Code you have already installed keeps
          working.
        </p>
      </Section>

      <Section title="Warranty and liability">
        <p className="m-0">
          FrameKit is provided as is, without warranties beyond those the law requires. To the
          extent the law allows, our total liability is limited to what you paid for your license.
        </p>
      </Section>

      <Section title="Changes and law">
        <p className="m-0">
          We may update these terms; the date above shows the latest version, and changes do not
          take away rights from licenses already bought. These terms are governed by the law of{" "}
          {LEGAL.governingLaw}. Questions: {LEGAL.contactEmail}.
        </p>
      </Section>
    </LegalPage>
  );
}
