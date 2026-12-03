// Types for core.mjs (read by the docs site for the data previews of batch examples).
import type { ZodType } from "zod";

export type BatchRow = Record<string, unknown>;
export function parseCsv(text: string): Record<string, string>[];
export function readRows(file: string): BatchRow[];
export function describeIssues(error: {
  issues: Array<{ path: PropertyKey[]; message: string }>;
}): string;

export type BatchEntry = {
  row: number;
  id: string;
  file: string | null;
  durationSeconds: number | null;
  status: "rendered" | "skipped" | "invalid" | "failed";
  error: string | null;
};
export type BatchManifest = {
  generatedAt: string;
  summary: {
    rows: number;
    rendered: number;
    skipped: number;
    invalid: number;
    failed: number;
    totalSeconds: number;
    averageSecondsPerVideo: number | null;
  };
  videos: BatchEntry[];
};
export function runBatch(o: {
  rows: unknown[];
  batch: {
    row: ZodType;
    id: (r: never) => string;
    slug: (r: never) => string;
    props: (r: never) => Record<string, unknown>;
  };
  baseProps: Record<string, unknown>;
  outDir: string;
  render: (job: {
    props: Record<string, unknown>;
    file: string;
  }) => Promise<{ durationSeconds: number }>;
  force?: boolean;
  concurrency?: number;
  log?: (line: string) => void;
  now?: () => number;
}): Promise<BatchManifest>;
