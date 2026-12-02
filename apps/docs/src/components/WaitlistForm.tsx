"use client";

import { useState, type FormEvent } from "react";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

/** Email signup that posts to /api/waitlist. */
export function WaitlistForm({ source = "site" }: { source?: string }) {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          website: data.get("website") || undefined,
          source,
        }),
      });
      const body = (await res.json()) as { ok: boolean; status?: string; error?: string };
      if (!body.ok) throw new Error(body.error ?? "Something went wrong.");
      setState({
        kind: "done",
        message:
          body.status === "exists"
            ? "You're already subscribed. We'll be in touch."
            : "Thanks! We'll email you when something new ships.",
      });
    } catch (error) {
      setState({ kind: "error", message: (error as Error).message });
    }
  }

  if (state.kind === "done") {
    return (
      <p role="status" className="m-0 font-medium text-emerald-700">
        {state.message}
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full max-w-md flex-col gap-2 sm:flex-row sm:flex-wrap"
    >
      <label htmlFor={`waitlist-${source}`} className="sr-only">
        Email address
      </label>
      <input
        id={`waitlist-${source}`}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@company.com"
        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <button
        type="submit"
        disabled={state.kind === "sending"}
        className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
      >
        {state.kind === "sending" ? "Sending…" : "Get updates"}
      </button>
      {state.kind === "error" && (
        <p role="alert" className="m-0 text-sm text-red-600 sm:basis-full">
          {state.message}
        </p>
      )}
    </form>
  );
}
