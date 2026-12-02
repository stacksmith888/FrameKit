// The sign-in link lands here. Signing in takes a button press (a POST), so mail scanners and
// link previews that open the URL do not use up the single-use link.
import type { Metadata } from "next";
import { completeSignInAction } from "../actions";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
  // The token is in this page's URL: never send it to other sites as a referrer.
  referrer: "no-referrer",
};

export default async function VerifyPage(props: PageProps<"/account/verify">) {
  const { token } = await props.searchParams;
  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-16">
      <h1 className="m-0 text-3xl font-bold tracking-tight">Sign in to FrameKit</h1>
      {typeof token === "string" && token ? (
        <form action={completeSignInAction}>
          <input type="hidden" name="token" value={token} />
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-500"
          >
            Sign in
          </button>
        </form>
      ) : (
        <p className="m-0 text-slate-600">
          This link is incomplete. Open the link from your email again, or{" "}
          <a href="/account" className="underline">
            ask for a new one
          </a>
          .
        </p>
      )}
    </main>
  );
}
