"use client";
// Shown on /pricing when /api/checkout sent the buyer back (?checkout=error|busy|invalid).
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const MESSAGES: Record<string, string> = {
  error: "We couldn't start checkout. Nothing was charged. Please try again in a minute.",
  busy: "Too many checkout attempts. Please wait a minute and try again.",
  invalid: "That plan doesn't exist. Pick one of the plans below.",
};

function Notice() {
  const code = useSearchParams().get("checkout");
  const message = code ? MESSAGES[code] : undefined;
  if (!message) return null;
  return (
    <p
      role="alert"
      className="m-0 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
    >
      {message}
    </p>
  );
}

export function CheckoutNotice() {
  return (
    <Suspense fallback={null}>
      <Notice />
    </Suspense>
  );
}
