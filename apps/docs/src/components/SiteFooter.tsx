import Link from "next/link";
import { REMOTION_PRICING_URL } from "@/lib/pricing";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-slate-200">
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
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/components" className="hover:text-slate-900">
            Components
          </Link>
          <Link href="/templates" className="hover:text-slate-900">
            Templates
          </Link>
          <Link href="/pricing" className="hover:text-slate-900">
            Pricing
          </Link>
          <Link href="/license" className="hover:text-slate-900">
            License
          </Link>
          <a href="/r/registry.json" className="hover:text-slate-900">
            Registry
          </a>
        </nav>
      </div>
    </footer>
  );
}
