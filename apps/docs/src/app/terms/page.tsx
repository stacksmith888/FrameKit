// TODO: review before launch (draft terms of sale and use).
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms for using FrameKit and this site.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      intro="The terms for using FrameKit, its registry and downloads, and this site."
    >
      <Section title="What you get">
        <p className="m-0">
          FrameKit&apos;s components, video templates, CLI and GitHub Action, free of charge. What
          you may do with them is set out in the{" "}
          <Link href="/license" className="underline">
            license
          </Link>
          . FrameKit is made available by {LEGAL.owner}.
        </p>
      </Section>

      <Section title="Availability">
        <p className="m-0">
          We aim to keep the registry and downloads available, but they may be interrupted for
          maintenance or reasons outside our control. Code you have already installed keeps working.
        </p>
      </Section>

      <Section title="Warranty and liability">
        <p className="m-0">
          FrameKit is provided free and as is, without warranties beyond those the law requires. To
          the extent the law allows, we are not liable for damages arising from its use.
        </p>
      </Section>

      <Section title="Changes and law">
        <p className="m-0">
          We may update these terms; the date above shows the latest version. These terms are
          governed by the law of {LEGAL.governingLaw}. Questions: {LEGAL.contactEmail}.
        </p>
      </Section>
    </LegalPage>
  );
}
