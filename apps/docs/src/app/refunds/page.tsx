// TODO: review before launch (draft refund policy).
import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Refund policy",
  description: `FrameKit refunds: a full refund within ${LEGAL.refundDays} days of purchase.`,
  alternates: { canonical: "/refunds" },
};

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro={`If FrameKit isn't right for you, ask for a full refund within ${LEGAL.refundDays} days of your purchase.`}
    >
      <Section title={`${LEGAL.refundDays}-day refunds`}>
        <p className="m-0">
          Within {LEGAL.refundDays} days of purchase you can get a full refund for any reason. After
          that, refunds are at our discretion, for example when the product does not work as
          described and we can&apos;t fix it.
        </p>
      </Section>
      <Section title="How to ask">
        <p className="m-0">
          Use the link in your receipt from Polar, our merchant of record, or open{" "}
          <Link href="/account" className="underline">
            your account
          </Link>{" "}
          and choose &quot;Receipts and invoices&quot;. You can also email {LEGAL.contactEmail} with
          the address you bought with.
        </p>
      </Section>
      <Section title="What happens to your license">
        <p className="m-0">
          A refund ends the license. The license key stops working, access to the private GitHub
          repository is removed, and you must stop using the Pro components and templates and delete
          their source. The same happens if a payment is reversed through a chargeback or dispute.
        </p>
      </Section>
      <Section title="Partial refunds">
        <p className="m-0">
          A partial refund (for example a price adjustment) does not end the license.
        </p>
      </Section>
    </LegalPage>
  );
}
