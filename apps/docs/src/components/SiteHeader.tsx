import { isPaidPath, PAID_PLANS } from "@/lib/plans";
import { IntentLink as Link } from "./IntentLink";

// Every page shows these links on load, so they prefetch on intent (hover, focus, touch) rather
// than on sight: prefetching them all right after load (the home page and the playground bring
// Remotion with them) slows the page being opened, on phones especially.

const NAV = [
  { href: "/components", label: "Components" },
  { href: "/playground", label: "Playground" },
  { href: "/templates", label: "Templates" },
  { href: "/examples", label: "Examples" },
  { href: "/whats-new", label: "What's new" },
  { href: "/pricing", label: "Pricing" },
  { href: "/license", label: "License" },
].filter((n) => PAID_PLANS || !isPaidPath(n.href));

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 text-sm sm:gap-6 sm:px-6"
      >
        <Link href="/" className="shrink-0 font-bold tracking-tight text-slate-900">
          FrameKit
        </Link>
        {/* On narrow screens the section links scroll sideways; the rest stays put. */}
        <div className="-my-2 flex min-w-0 flex-1 gap-4 overflow-x-auto py-2 whitespace-nowrap [scrollbar-width:none] sm:gap-6">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-slate-600 hover:text-slate-900">
              {n.label}
            </Link>
          ))}
        </div>
        {PAID_PLANS ? (
          <>
            <Link href="/account" className="shrink-0 text-slate-600 hover:text-slate-900">
              Account
            </Link>
            <Link
              href="/pricing"
              className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 font-semibold whitespace-nowrap text-white hover:bg-slate-700"
            >
              Get Pro
            </Link>
          </>
        ) : (
          <Link
            href="/try"
            className="shrink-0 rounded-md bg-slate-900 px-3 py-1.5 font-semibold whitespace-nowrap text-white hover:bg-slate-700"
          >
            Try it
          </Link>
        )}
      </nav>
    </header>
  );
}
