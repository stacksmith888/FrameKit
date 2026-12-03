// Stripe: MRR at the end of the month (and of the five before it), its change, and customers
// gained and lost. Needs a restricted key with read access to Subscriptions
// (STRIPE_RESTRICTED_KEY); nothing is written to Stripe.
//
// How MRR is counted (the README repeats this):
// - Every subscription is listed once (GET /v1/subscriptions?status=all) and its state at a
//   moment is rebuilt from its dates: it counts at time T if it started (start_date) by T, had
//   not ended (ended_at) by T, and was not in a free trial (trial_start..trial_end) at T.
//   Subscriptions that never activated (incomplete, incomplete_expired) never count.
// - A subscription's monthly amount is the sum of its items' unit_amount × quantity, scaled to
//   one month: yearly ÷ 12, weekly × 52 ÷ 12, daily × 365 ÷ 12, each ÷ interval_count.
//   Metered and tiered prices have no fixed amount and are left out, with a warning.
// - Amounts are list prices: discounts and taxes are not applied. Items are the subscription's
//   current ones, so a plan changed since then counts at its new price for past months.
// - One currency: stats.currency in .framekit.json, else the one with the most MRR. The others
//   are left out with a warning (no exchange rates are guessed).
// - A customer is new in a month if their first counted subscription starts in it, and churned
//   if they had one counting at the month's start and none at its end.
// Docs: https://docs.stripe.com/api/subscriptions/list, .../subscriptions/object
import { getJson, type Http } from "./http.js";
import { monthsEnding, type Month } from "./month.js";
import {
  DEFAULT_WINDOW,
  percentChange,
  type Metric,
  type Series,
  type SourceResult,
} from "./types.js";

type Price = {
  currency: string;
  unit_amount: number | null;
  billing_scheme?: string;
  recurring: {
    interval: "day" | "week" | "month" | "year";
    interval_count: number;
    usage_type?: string;
  } | null;
};

export type StripeSubscription = {
  id: string;
  customer: string | { id: string };
  status: string;
  start_date: number;
  ended_at: number | null;
  trial_start: number | null;
  trial_end: number | null;
  currency: string;
  items: { data: { quantity?: number | null; price: Price }[]; has_more?: boolean };
};

type List = { data: StripeSubscription[]; has_more: boolean };

const PER_MONTH = { day: 365 / 12, week: 52 / 12, month: 1, year: 1 / 12 } as const;

/** Currencies whose amounts have no minor unit (https://docs.stripe.com/currencies#zero-decimal). */
const ZERO_DECIMAL = new Set(
  "bif clp djf gnf jpy kmf krw mga pyg rwf ugx vnd vuv xaf xof xpf".split(" "),
);
const SYMBOL: Record<string, string> = { usd: "$", eur: "€", gbp: "£", jpy: "¥", inr: "₹" };

export function currencyPrefix(currency: string): string {
  return SYMBOL[currency] ?? `${currency.toUpperCase()} `;
}

/** Monthly amount in the currency's major unit, and the items left out. */
export function monthlyAmount(sub: StripeSubscription): { amount: number; skipped: number } {
  let minor = 0;
  let skipped = 0;
  for (const item of sub.items.data) {
    const r = item.price.recurring;
    if (!r || r.usage_type === "metered" || item.price.unit_amount === null) {
      skipped++;
      continue;
    }
    minor +=
      (item.price.unit_amount * (item.quantity ?? 1) * PER_MONTH[r.interval]) / r.interval_count;
  }
  const amount = ZERO_DECIMAL.has(sub.currency) ? minor : minor / 100;
  return { amount, skipped };
}

const NEVER_ACTIVE = new Set(["incomplete", "incomplete_expired"]);

/** Whether the subscription counted toward MRR at `t` (ms). */
export function countsAt(sub: StripeSubscription, t: number): boolean {
  const s = t / 1000;
  if (NEVER_ACTIVE.has(sub.status)) return false;
  if (sub.start_date > s) return false;
  if (sub.ended_at !== null && sub.ended_at <= s) return false;
  if (
    sub.trial_start !== null &&
    sub.trial_end !== null &&
    sub.trial_start <= s &&
    s < sub.trial_end
  ) {
    return false;
  }
  return true;
}

export async function listSubscriptions(key: string, http: Http): Promise<StripeSubscription[]> {
  const all: StripeSubscription[] = [];
  let after: string | undefined;
  for (let page = 0; page < 1000; page++) {
    const query = new URLSearchParams({ status: "all", limit: "100" });
    if (after) query.set("starting_after", after);
    const { data } = await getJson<List>(
      "Stripe",
      `https://api.stripe.com/v1/subscriptions?${query}`,
      { headers: { Authorization: `Bearer ${key}` } },
      http,
    );
    all.push(...data.data);
    if (!data.has_more || data.data.length === 0) return all;
    after = data.data.at(-1)!.id;
  }
  return all;
}

export function stripeStatsFrom(
  subs: StripeSubscription[],
  {
    month,
    currency: wanted,
    window = DEFAULT_WINDOW,
  }: { month: Month; currency?: string; window?: number },
): SourceResult {
  const warnings: string[] = [];
  const months = monthsEnding(month, window);
  const labels = months.map((m) => m.short);
  const customer = (s: StripeSubscription) =>
    typeof s.customer === "string" ? s.customer : s.customer.id;

  // Pick the currency.
  const byCurrency = new Map<string, number>();
  for (const s of subs) {
    if (countsAt(s, month.end - 1)) {
      byCurrency.set(s.currency, (byCurrency.get(s.currency) ?? 0) + monthlyAmount(s).amount);
    }
  }
  const currency =
    wanted?.toLowerCase() ?? [...byCurrency].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "usd";
  const others = [...byCurrency.keys()].filter((c) => c !== currency);
  if (others.length) {
    warnings.push(
      `Stripe: MRR counts ${currency.toUpperCase()} subscriptions only; ${others
        .map((c) => c.toUpperCase())
        .join(", ")} left out (set stats.currency to choose).`,
    );
  }
  const own = subs.filter((s) => s.currency === currency);
  const skippedItems = own.reduce((n, s) => n + monthlyAmount(s).skipped, 0);
  if (skippedItems) {
    warnings.push(
      `Stripe: ${skippedItems} metered or tiered price(s) have no fixed amount and are left out of MRR.`,
    );
  }
  if (own.some((s) => s.items.has_more)) {
    warnings.push(
      "Stripe: some subscriptions have more than 10 items; only the first 10 are counted.",
    );
  }

  const mrrAt = (t: number) =>
    Math.round(
      own.filter((s) => countsAt(s, t)).reduce((sum, s) => sum + monthlyAmount(s).amount, 0),
    );
  const customersAt = (t: number) => new Set(own.filter((s) => countsAt(s, t)).map(customer));
  const firstStart = new Map<string, number>();
  for (const s of own) {
    if (NEVER_ACTIVE.has(s.status)) continue;
    const c = customer(s);
    firstStart.set(c, Math.min(firstStart.get(c) ?? Infinity, s.start_date * 1000));
  }

  const mrr = months.map((m) => mrrAt(m.end - 1));
  const newCustomers = months.map(
    (m) => [...firstStart.values()].filter((t) => t >= m.start && t < m.end).length,
  );
  const churned = months.map((m) => {
    const before = customersAt(m.start - 1);
    const after = customersAt(m.end - 1);
    return [...before].filter((c) => !after.has(c)).length;
  });
  const active = customersAt(month.end - 1).size;
  const prefix = currencyPrefix(currency);
  const prevMrr = mrrAt(month.start - 1);

  const metrics: Metric[] = [
    {
      id: "mrr",
      label: "Monthly recurring revenue",
      value: mrr.at(-1)!,
      prefix,
      ...optionalDelta(percentChange(mrr.at(-1)!, prevMrr)),
      sparkline: mrr,
    },
    {
      id: "newCustomers",
      label: "New customers",
      value: newCustomers.at(-1)!,
      ...optionalDelta(percentChange(newCustomers.at(-1)!, newCustomers.at(-2)!)),
      sparkline: newCustomers,
    },
    {
      id: "churnedCustomers",
      label: "Churned customers",
      value: churned.at(-1)!,
      invertDelta: true,
      ...optionalDelta(percentChange(churned.at(-1)!, churned.at(-2)!)),
      sparkline: churned,
    },
    { id: "activeCustomers", label: "Paying customers", value: active },
  ];
  const series: Series[] = [
    { id: "mrr", title: `MRR (${currency.toUpperCase()})`, labels, values: mrr, prefix },
    { id: "newCustomers", title: "New customers by month", labels, values: newCustomers },
  ];
  return { metrics, series, warnings };
}

const optionalDelta = (d: number | undefined) => (d === undefined ? {} : { delta: d });

export async function stripeStats(o: {
  key: string;
  month: Month;
  window?: number;
  currency?: string;
  http: Http;
}): Promise<SourceResult> {
  if (!/^(rk|sk)_(live|test)_/.test(o.key)) {
    throw new Error("STRIPE_RESTRICTED_KEY does not look like a Stripe key (rk_live_…).");
  }
  const subs = await listSubscriptions(o.key, o.http);
  const result = stripeStatsFrom(subs, {
    month: o.month,
    ...(o.window ? { window: o.window } : {}),
    ...(o.currency ? { currency: o.currency } : {}),
  });
  if (o.key.startsWith("sk_")) {
    result.warnings.push(
      "Stripe: this is a secret key with full access; a restricted key with Subscriptions read is enough.",
    );
  }
  return result;
}
