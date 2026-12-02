import type { Metadata } from "next";
import Link from "next/link";
import { TIERS } from "@/lib/pricing";
import { getAccount, type AccountLicense, type AccountOrder } from "@/server/account";
import { csrfToken } from "@/server/auth";
import { getSignedIn } from "@/server/session";
import { receiptsAction, signOutAction } from "./actions";
import { AddSeat, RegenerateKey, RemoveSeat, SignInForm } from "./forms";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

const tierName = (id: string) => TIERS.find((t) => t.id === id)?.name ?? id;
const date = (d: Date) =>
  d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(
    cents / 100,
  );

function Badge({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
        ok ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
      }`}
    >
      {children}
    </span>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="m-0 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
      {children}
    </p>
  );
}

export default async function AccountPage(props: PageProps<"/account">) {
  const query = await props.searchParams;
  const signedIn = await getSignedIn();

  if (!signedIn) {
    return (
      <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
        <h1 className="m-0 text-4xl font-bold tracking-tight">Your account</h1>
        {query.signin === "expired" && (
          <Notice>
            That sign-in link has expired or was already used. Ask for a new one below.
          </Notice>
        )}
        <p className="m-0 text-lg text-slate-600">
          Sign in with the email address you used at checkout. We&apos;ll email you a link; no
          password needed.
        </p>
        <SignInForm />
        <p className="m-0 text-sm text-slate-600">
          No purchase yet?{" "}
          <Link href="/pricing" className="underline">
            See plans
          </Link>
          .
        </p>
      </main>
    );
  }

  const { customer, sessionHash } = signedIn;
  const csrf = csrfToken(sessionHash);
  const account = await getAccount(customer.id);

  return (
    <main className="mx-auto max-w-4xl space-y-12 px-6 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="m-0 text-4xl font-bold tracking-tight">Your account</h1>
          <p className="m-0 text-slate-600">
            Signed in as <strong>{customer.email}</strong>
          </p>
        </div>
        <form action={signOutAction}>
          <input type="hidden" name="csrf" value={csrf} />
          <button
            type="submit"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
          >
            Sign out
          </button>
        </form>
      </header>

      {query.receipts === "unavailable" && (
        <Notice>Receipts are not available right now. Please try again later.</Notice>
      )}

      <section className="space-y-6" aria-labelledby="licenses">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="licenses" className="m-0 text-2xl font-semibold">
            Licenses
          </h2>
          <Link href="/install-pro" className="text-sm underline">
            How to install Pro components
          </Link>
        </div>
        {account.licenses.length === 0 && (
          <p className="m-0 text-slate-600">
            No licenses yet. If you just bought one, it appears here within a minute.
          </p>
        )}
        {account.licenses.map((license) => (
          <LicenseCard key={license.id} license={license} csrf={csrf} />
        ))}
      </section>

      <section className="space-y-4" aria-labelledby="orders">
        <h2 id="orders" className="m-0 text-2xl font-semibold">
          Orders
        </h2>
        <Orders orders={account.orders} />
        {customer.providerCustomerId && (
          <form action={receiptsAction}>
            <input type="hidden" name="csrf" value={csrf} />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
            >
              Receipts and invoices
            </button>
          </form>
        )}
      </section>
    </main>
  );
}

function LicenseCard({ license, csrf }: { license: AccountLicense; csrf: string }) {
  const active = license.status === "active";
  const live = license.seats.length;
  return (
    <article
      aria-labelledby={`license-${license.id}`}
      className="space-y-5 rounded-2xl border border-slate-200 p-6"
      data-testid="license"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h3 id={`license-${license.id}`} className="m-0 text-lg font-semibold">
          FrameKit {tierName(license.tier)}
        </h3>
        <Badge ok={active}>{active ? "Active" : "Revoked"}</Badge>
        <span className="text-sm text-slate-600">since {date(license.createdAt)}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="m-0">
          License key ending in{" "}
          <code data-testid="key-last4" className="font-semibold">
            {license.keyLast4}
          </code>
          {license.keyRotatedAt && (
            <span className="text-sm text-slate-600"> (replaced {date(license.keyRotatedAt)})</span>
          )}
        </p>
        {active && <RegenerateKey licenseId={license.id} csrf={csrf} />}
      </div>

      {active && license.entitlements.templates && (
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="m-0 font-semibold">
              GitHub access{" "}
              <span className="font-normal text-slate-600">
                ({live} of {license.seatLimit} {license.seatLimit === 1 ? "seat" : "seats"} used)
              </span>
            </h4>
            <a href="/api/downloads/templates" className="text-sm font-medium underline" download>
              Download templates (.zip)
            </a>
          </div>
          {license.seats.length > 0 && (
            <ul className="m-0 list-none space-y-2 p-0">
              {license.seats.map((seat) => (
                <li key={seat.id} className="flex flex-wrap items-center gap-3">
                  <span className="font-mono">{seat.username}</span>
                  <Badge ok={seat.status === "active"}>
                    {seat.status === "pending"
                      ? "Invited"
                      : seat.status === "failed"
                        ? "Failed: add again to retry"
                        : "Has access"}
                  </Badge>
                  <RemoveSeat
                    licenseId={license.id}
                    seatId={seat.id}
                    csrf={csrf}
                    username={seat.username}
                  />
                </li>
              ))}
            </ul>
          )}
          {live < license.seatLimit && <AddSeat licenseId={license.id} csrf={csrf} />}
        </div>
      )}
    </article>
  );
}

function Orders({ orders }: { orders: AccountOrder[] }) {
  if (orders.length === 0) return <p className="m-0 text-slate-600">No orders yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-600">
            <th className="py-2 pr-4 font-medium">Date</th>
            <th className="py-2 pr-4 font-medium">Plan</th>
            <th className="py-2 pr-4 font-medium">Amount</th>
            <th className="py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-slate-100">
              <td className="py-2 pr-4">{date(o.createdAt)}</td>
              <td className="py-2 pr-4">{tierName(o.tier)}</td>
              <td className="py-2 pr-4">{money(o.amount, o.currency)}</td>
              <td className="py-2 capitalize">{o.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
