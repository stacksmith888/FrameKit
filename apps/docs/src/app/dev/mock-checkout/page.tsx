// Stand-in for the provider's hosted checkout, for tests and offline development. Exists only
// when PAYMENT_PROVIDER=mock and ALLOW_MOCK_PAYMENTS=1; it never charges anything.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { connection } from "next/server";
import { isPaidTier, TIERS } from "@/lib/pricing";
import { mockRequestAllowed } from "@/server/payments";

export const metadata: Metadata = {
  title: "Mock checkout",
  robots: { index: false, follow: false },
};

export default async function MockCheckoutPage(props: PageProps<"/dev/mock-checkout">) {
  await connection();
  const host = (await headers()).get("host");
  if (!host || !URL.canParse(`http://${host}`) || !mockRequestAllowed(new URL(`http://${host}`))) {
    notFound();
  }
  const query = await props.searchParams;
  const tierId = typeof query.tier === "string" ? query.tier : "";
  const checkout = typeof query.checkout === "string" ? query.checkout : "";
  const tier = TIERS.find((t) => t.id === tierId);
  if (!tier || !isPaidTier(tier.id) || !checkout) notFound();

  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-16">
      <p className="m-0 rounded-lg bg-amber-100 px-3 py-2 text-sm font-medium text-amber-950">
        Test mode: no payment is taken.
      </p>
      <h1 className="m-0 text-3xl font-bold tracking-tight">
        FrameKit {tier.name}: ${tier.price}
      </h1>
      <form action="/api/dev/mock-pay" method="post" className="space-y-4">
        <input type="hidden" name="tier" value={tier.id} />
        <input type="hidden" name="checkout" value={checkout} />
        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500"
        >
          Pay ${tier.price}
        </button>
      </form>
    </main>
  );
}
