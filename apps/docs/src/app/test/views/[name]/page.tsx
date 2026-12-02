import { ThemeProvider, presetNames, type ThemePresetName } from "@framekit/kit/theme";
import { CounterView } from "@framekit/kit/views";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

// Renders a single View at a fixed progress for Playwright visual snapshots:
// /test/views/counter?progress=0.5&theme=dark
export const metadata: Metadata = { robots: { index: false, follow: false } };

const VIEWS: Record<string, (progress: number) => ReactNode> = {
  counter: (progress) => (
    <CounterView
      progress={progress}
      from={0}
      to={128400}
      prefix="$"
      className="text-8xl font-bold tracking-tight"
    />
  ),
};

export default async function ViewTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ progress?: string; theme?: string }>;
}) {
  const { name } = await params;
  const { progress = "1", theme = "light" } = await searchParams;
  const view = VIEWS[name];
  if (!view) notFound();
  const t = presetNames.includes(theme as ThemePresetName) ? (theme as ThemePresetName) : "light";

  return (
    <div data-testid="view" className="inline-block">
      <ThemeProvider theme={t} className="p-8">
        {view(Number(progress))}
      </ThemeProvider>
    </div>
  );
}
