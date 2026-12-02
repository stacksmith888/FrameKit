import type { Metadata } from "next";
import Link from "next/link";
import { TrackOnMount } from "@/components/Analytics";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Your FrameKit license is on its way.",
  robots: { index: false, follow: false },
};

// Checkout returns here with ?session=<checkout id>. The order itself is confirmed by the
// payment provider's webhook, which sends the license email; this page only explains what next.
export default function ThankYouPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-10 px-6 py-16">
      <TrackOnMount event="checkout_success" />
      <header className="space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Thank you!</h1>
        <p className="m-0 text-lg text-slate-600">
          Check your email. Your license key and setup steps are on their way and usually arrive
          within a minute.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="next-steps">
        <h2 id="next-steps" className="m-0 text-xl font-semibold">
          Next steps
        </h2>
        <ol className="m-0 list-decimal space-y-2 pl-5 text-slate-700">
          <li>
            Add the key from the email to your project&apos;s <code>.env.local</code> as{" "}
            <code>FRAMEKIT_LICENSE_KEY</code>.
          </li>
          <li>
            Add the <code>@framekit-pro</code> registry to <code>components.json</code> (the email
            has the exact snippet).
          </li>
          <li>
            Install a Pro component: <code>npx shadcn@latest add @framekit-pro/kpi-card</code>
          </li>
          <li>
            On Pro and Team, open your{" "}
            <Link href="/account" className="underline">
              account
            </Link>{" "}
            to connect GitHub and download the templates.
          </li>
        </ol>
      </section>

      <section className="space-y-2 text-sm text-slate-600" aria-label="Help">
        <p className="m-0">
          No email after 10 minutes? Check your spam folder, then sign in to your{" "}
          <Link href="/account" className="underline">
            account
          </Link>{" "}
          with the address you paid with to see your license.
        </p>
        <p className="m-0">
          Your purchase is covered by the{" "}
          <Link href="/license" className="underline">
            FrameKit license
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
