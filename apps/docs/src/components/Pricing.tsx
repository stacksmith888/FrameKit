import Link from "next/link";
import { REMOTION_LICENSE_NOTE, REMOTION_PRICING_URL, TIERS, type Tier } from "@/lib/pricing";

function TierCta({ tier }: { tier: Tier }) {
  const base =
    "mt-auto block rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors";
  const style = tier.highlighted
    ? "bg-indigo-600 text-white hover:bg-indigo-500"
    : "border border-slate-300 text-slate-900 hover:bg-slate-50";
  if (tier.cta.href?.startsWith("/")) {
    return (
      <Link href={tier.cta.href} className={`${base} ${style}`}>
        {tier.cta.label}
      </Link>
    );
  }
  if (tier.cta.href) {
    return (
      <a href={tier.cta.href} className={`${base} ${style}`} data-checkout={tier.id}>
        {tier.cta.label}
      </a>
    );
  }
  // No checkout configured yet (NEXT_PUBLIC_CHECKOUT_URL_* unset): collect interest instead.
  return (
    <Link href="/#waitlist" className={`${base} ${style}`} data-checkout={tier.id}>
      Join the waitlist
    </Link>
  );
}

/** The Remotion licensing notice required next to every price. */
export function LicenseBox() {
  return (
    <aside
      className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950"
      aria-label="Remotion license"
    >
      <p className="m-0">
        <strong>Remotion license.</strong> {REMOTION_LICENSE_NOTE}{" "}
        <a href={REMOTION_PRICING_URL} className="font-medium underline">
          See Remotion pricing
        </a>
        .
      </p>
    </aside>
  );
}

export function PricingTable() {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {TIERS.map((tier) => (
          <article
            key={tier.id}
            aria-labelledby={`tier-${tier.id}`}
            className={`flex flex-col gap-5 rounded-2xl border p-6 ${
              tier.highlighted
                ? "border-indigo-500 shadow-lg ring-1 ring-indigo-500"
                : "border-slate-200"
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 id={`tier-${tier.id}`} className="m-0 text-lg font-semibold">
                  {tier.name}
                </h3>
                {tier.highlighted && (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    Includes templates
                  </span>
                )}
              </div>
              <p className="m-0 text-sm text-slate-600">{tier.blurb}</p>
            </div>
            <p className="m-0">
              <span className="text-4xl font-bold tracking-tight">${tier.price}</span>
              <span className="text-sm text-slate-500"> USD</span>
            </p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              {tier.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span aria-hidden="true" className="text-indigo-600">
                    ✓
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <TierCta tier={tier} />
          </article>
        ))}
      </div>
      <LicenseBox />
      <p className="m-0 text-sm text-slate-500">
        Read the plain-language{" "}
        <Link href="/license" className="underline">
          license
        </Link>{" "}
        for what each plan allows.
      </p>
    </div>
  );
}
