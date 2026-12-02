import { presetNames, type ThemePresetName } from "@framekit/kit/theme";
import { demoBySlug } from "@framekit/studio/demos";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ViewStage } from "./ViewStage";

// Renders a demo with the raw Views at a fixed progress, for Playwright visual snapshots:
// /test/views/bar-chart?progress=0.5&theme=dark
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ViewTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ name: string }>;
  searchParams: Promise<{ progress?: string; theme?: string }>;
}) {
  const { name } = await params;
  const { progress = "1", theme = "dark" } = await searchParams;
  if (!demoBySlug[name]) notFound();
  const t = presetNames.includes(theme as ThemePresetName) ? (theme as ThemePresetName) : "dark";
  return <ViewStage slug={name} progress={Number(progress)} theme={t} />;
}
