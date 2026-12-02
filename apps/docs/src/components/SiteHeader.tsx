import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6 text-sm">
        <Link href="/" className="font-bold tracking-tight text-slate-900">
          FrameKit
        </Link>
        <Link href="/components" className="text-slate-600 hover:text-slate-900">
          Components
        </Link>
      </nav>
    </header>
  );
}
