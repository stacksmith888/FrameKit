import type { Tier } from "@/lib/catalog";
import { PAID_PLANS } from "@/lib/plans";

/** Free / Pro. Without paid plans everything is free, so there is nothing to show. */
export function TierBadge({ tier }: { tier: Tier }) {
  if (!PAID_PLANS) return null;
  return tier === "free" ? (
    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
      Free
    </span>
  ) : (
    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
      Pro
    </span>
  );
}
