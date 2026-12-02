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
      intro="We collect as little as we can: what we need to sell you a license, deliver it and keep the site working."
    >
      <Section title="Who we are">
        <p className="m-0">
          {LEGAL.owner} runs this site. Contact: {LEGAL.contactEmail}.
        </p>
      </Section>

      <Section title="What we collect and why">
        <ul className="m-0 list-disc space-y-1 pl-5">
          <li>
            <strong>Purchases:</strong> your email address, the plan, the amount and the payment
            provider&apos;s order and customer ids, to deliver your license, show your orders and
            handle refunds. We never see or store card details.
          </li>
          <li>
            <strong>Licenses:</strong> a one-way hash of your license key (not the key itself), its
            last four characters, and its status.
          </li>
          <li>
            <strong>GitHub access:</strong> the GitHub usernames you add, to give and remove read
            access to the private repository.
          </li>
          <li>
            <strong>Signing in:</strong> one-time sign-in links (stored as hashes, valid 15 minutes)
            and a session cookie (30 days, or until you sign out).
          </li>
          <li>
            <strong>Updates:</strong> your email address if you sign up for product updates. Email
            us to be removed at any time.
          </li>
          <li>
            <strong>Abuse protection:</strong> request counters keyed by a one-way hash of your IP
            address or license key, kept for minutes.
          </li>
        </ul>
      </Section>

      <Section title="Cookies">
        <p className="m-0">
          We set cookies only when you sign in: a session cookie that keeps you signed in, and a
          second one that tells our pages you may be signed in. Both are needed for the account to
          work. We use no advertising or tracking cookies.
        </p>
      </Section>

      <Section title="Analytics">
        <p className="m-0">
          We count page views and a few actions (such as starting a checkout or installing a
          component) with Plausible Analytics, which uses no cookies and stores nothing on your
          device. Addresses are sent without their query strings, and no emails, keys or other
          identifiers are included. If your browser sends Do Not Track or Global Privacy Control,
          nothing is sent.
        </p>
      </Section>

      <Section title="Who processes your data">
        <ul className="m-0 list-disc space-y-1 pl-5">
          <li>Polar, our merchant of record: checkout, payment, tax, receipts and refunds.</li>
          <li>Resend: sending license, sign-in and account emails.</li>
          <li>GitHub: repository access for the usernames you add.</li>
          <li>Plausible: privacy-friendly, aggregated analytics.</li>
          <li>{LEGAL.hosting}: hosting the site and its database.</li>
        </ul>
      </Section>

      <Section title="How long we keep it">
        <p className="m-0">
          Order and license records are kept as long as the law requires for tax and accounting, and
          as long as your license exists. Sign-in links expire after 15 minutes and sessions after
          30 days.
        </p>
      </Section>

      <Section title="Your choices">
        <p className="m-0">
          You can ask for a copy of your data, a correction, or deletion of anything we are not
          required to keep, by emailing {LEGAL.contactEmail} from the address you bought with.
        </p>
      </Section>
    </LegalPage>
  );
}
