// Shared layout for the legal pages, with the draft notice they carry until reviewed.
import { LEGAL } from "@/lib/legal";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-6 py-12">
      {/* TODO: review before launch. Remove this notice once the text is approved. */}
      <p
        role="note"
        className="m-0 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
      >
        Draft. TODO: review before launch.
      </p>
      <header className="space-y-3">
        <h1 className="m-0 text-4xl font-bold tracking-tight">{title}</h1>
        <p className="m-0 text-lg text-slate-600">{intro}</p>
        <p className="m-0 text-sm text-slate-600">Last updated {LEGAL.lastUpdated}</p>
      </header>
      <div className="space-y-8">{children}</div>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="m-0 text-xl font-semibold">{title}</h2>
      <div className="space-y-2 text-slate-700">{children}</div>
    </section>
  );
}
