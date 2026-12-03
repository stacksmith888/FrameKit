import Link from "next/link";
import { isPaidPath, PAID_PLANS } from "@/lib/plans";
import { REMOTION_PRICING_URL } from "@/lib/pricing";

const FOOTER_LINKS = [
  { href: "/components", label: "Components" },
  { href: "/templates", label: "Templates" },
  { href: "/whats-new", label: "What's new" },
  { href: "/pricing", label: "Pricing" },
  { href: "/install-pro", label: "Install Pro" },
  { href: "/account", label: "Account" },
  { href: "/r/registry.json", label: "Registry" },
  { href: "/license", label: "License" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Refunds" },
].filter((l) => PAID_PLANS || !isPaidPath(l.href));

export function SiteFooter() {
  return (
    <footer className="fk-below-fold mt-24 border-t border-slate-200">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-slate-500 md:flex-row md:justify-between">
        <p className="m-0 max-w-md">
          FrameKit: animated React components for your site and your videos. Video rendering uses{" "}
          <a href="https://remotion.dev" className="underline">
            Remotion
          </a>
          , which has{" "}
          <a href={REMOTION_PRICING_URL} className="underline">
            its own license
          </a>
          .
        </p>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-3">
          {FOOTER_LINKS.map((l) =>
            l.href.endsWith(".json") ? (
              <a key={l.href} href={l.href} className="hover:text-slate-900">
                {l.label}
              </a>
            ) : (
              <Link key={l.href} href={l.href} className="hover:text-slate-900">
                {l.label}
              </Link>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
