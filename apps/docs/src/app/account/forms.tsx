"use client";
// Account forms that show a result in place (useActionState). They work without JavaScript too:
// the action runs and the page re-renders.
import { useActionState, useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import {
  addSeatAction,
  regenerateKeyAction,
  removeSeatAction,
  requestSignInAction,
  type ActionResult,
  type KeyResult,
} from "./actions";

const IDLE = { status: "idle" } as const;
const INPUT =
  "min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const PRIMARY =
  "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60";
const SECONDARY =
  "rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-60";

function Result({ result }: { result: ActionResult | KeyResult }) {
  if (result.status === "ok") {
    return (
      <p role="status" className="m-0 text-sm text-emerald-700">
        {result.message}
      </p>
    );
  }
  if (result.status === "error") {
    return (
      <p role="alert" className="m-0 text-sm text-red-700">
        {result.message}
      </p>
    );
  }
  return null;
}

export function SignInForm() {
  const [result, action, pending] = useActionState(requestSignInAction, IDLE);
  if (result.status === "ok") {
    return (
      <p role="status" className="m-0 max-w-xl rounded-lg bg-emerald-50 p-4 text-emerald-900">
        {result.message}
      </p>
    );
  }
  return (
    <form action={action} className="flex max-w-md flex-col gap-2">
      <label htmlFor="signin-email" className="text-sm font-medium">
        Email you bought with
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="signin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={INPUT}
        />
        <button type="submit" disabled={pending} className={PRIMARY}>
          {pending ? "Sending…" : "Email me a sign-in link"}
        </button>
      </div>
      <Result result={result} />
    </form>
  );
}

export function RegenerateKey({ licenseId, csrf }: { licenseId: string; csrf: string }) {
  const [result, action, pending] = useActionState(regenerateKeyAction, IDLE);
  const [copied, setCopied] = useState(false);
  if (result.status === "key") {
    return (
      <div className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-4">
        <p className="m-0 text-sm font-semibold text-amber-950">
          Your new key. It is shown only now: copy it to your environment and CI. The old key no
          longer works.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <code data-testid="new-key" className="rounded bg-white px-2 py-1 text-sm break-all">
            {result.key}
          </code>
          <button
            type="button"
            className={SECONDARY}
            onClick={async () => {
              await navigator.clipboard.writeText(result.key);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    );
  }
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm("Replace this key? The current key stops working immediately.")) {
          e.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="licenseId" value={licenseId} />
      <button type="submit" disabled={pending} className={SECONDARY}>
        {pending ? "Generating…" : "Regenerate key"}
      </button>
      <Result result={result} />
    </form>
  );
}

export function AddSeat({ licenseId, csrf }: { licenseId: string; csrf: string }) {
  const [result, action, pending] = useActionState(addSeatAction, IDLE);
  useEffect(() => {
    if (result.status === "ok") track("account_github_linked", {});
  }, [result]);
  const id = `seat-${licenseId}`;
  return (
    <form action={action} className="flex max-w-md flex-col gap-2">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="licenseId" value={licenseId} />
      <label htmlFor={id} className="text-sm font-medium">
        GitHub username
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          name="username"
          required
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className={INPUT}
        />
        <button type="submit" disabled={pending} className={PRIMARY}>
          {pending ? "Adding…" : "Give access"}
        </button>
      </div>
      <Result result={result} />
    </form>
  );
}

export function RemoveSeat(props: {
  licenseId: string;
  seatId: string;
  csrf: string;
  username: string;
}) {
  const [result, action, pending] = useActionState(removeSeatAction, IDLE);
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="csrf" value={props.csrf} />
      <input type="hidden" name="licenseId" value={props.licenseId} />
      <input type="hidden" name="seatId" value={props.seatId} />
      <button
        type="submit"
        disabled={pending}
        className={SECONDARY}
        aria-label={`Remove ${props.username}`}
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <Result result={result} />
    </form>
  );
}
