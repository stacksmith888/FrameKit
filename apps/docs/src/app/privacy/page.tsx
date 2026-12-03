// TODO: review before launch (draft privacy policy).
import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What FrameKit collects, why, who processes it, and your choices.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="We collect as little as we can: what we need to keep the site working and to send updates you ask for."
    >
      <Section title="Who we are">
        <p className="m-0">
          {LEGAL.owner} runs this site. Contact: {LEGAL.contactEmail}.
        </p>
      </Section>

      <Section title="What we collect and why">
        <ul className="m-0 list-disc space-y-1 pl-5">
          <li>
            <strong>Updates:</strong> your email address if you sign up for product updates. Email
            us to be removed at any time.
          </li>
          <li>
            <strong>Abuse protection:</strong> request counters keyed by a one-way hash of your IP
            address, kept for minutes.
          </li>
        </ul>
      </Section>

      <Section title="Cookies">
        <p className="m-0">We set no cookies: no advertising, tracking or session cookies.</p>
      </Section>

      <Section title="Analytics">
        <p className="m-0">
          We count page views and a few actions (such as trying the playground or installing a
          component) with Plausible Analytics, which uses no cookies and stores nothing on your
          device. Addresses are sent without their query strings, and no emails, keys or other
          identifiers are included. If your browser sends Do Not Track or Global Privacy Control,
          nothing is sent.
        </p>
      </Section>

      <Section title="Who processes your data">
        <ul className="m-0 list-disc space-y-1 pl-5">
          <li>Plausible: privacy-friendly, aggregated analytics.</li>
          <li>{LEGAL.hosting}: hosting the site.</li>
        </ul>
      </Section>

      <Section title="How long we keep it">
        <p className="m-0">
          Your email address, until you ask to stop getting updates. Request counters, for minutes.
        </p>
      </Section>

      <Section title="Your choices">
        <p className="m-0">
          You can ask for a copy of your data, a correction, or deletion of anything we are not
          required to keep, by emailing {LEGAL.contactEmail} from the address you signed up with.
        </p>
      </Section>
    </LegalPage>
  );
}
