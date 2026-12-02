import Link from "next/link";

const NAV = [
  { href: "/components", label: "Components" },
  { href: "/playground", label: "Playground" },
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/license", label: "License" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200">
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6 text-sm"
      >
        <Link href="/" className="font-bold tracking-tight text-slate-900">
          FrameKit
        </Link>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="text-slate-600 hover:text-slate-900">
            {n.label}
          </Link>
        ))}
        <Link
          href="/pricing"
          className="ml-auto rounded-md bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
        >
          Get Pro
        </Link>
      </nav>
    </header>
  );
}
