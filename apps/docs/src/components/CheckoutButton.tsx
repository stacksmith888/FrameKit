"use client";
// The submit button of a pricing card's checkout form; counts checkout_start (the form itself
// works without JavaScript).
import { track } from "@/lib/analytics";
import type { PaidTierId } from "@/lib/pricing";

export function CheckoutButton(props: { tier: PaidTierId; label: string; className: string }) {
  return (
    <button
      type="submit"
      className={props.className}
      data-checkout={props.tier}
      onClick={() => track("checkout_start", { tier: props.tier })}
    >
      {props.label}
    </button>
  );
}
