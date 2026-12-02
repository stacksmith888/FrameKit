import Link from "next/link";

const FAKE_LINES = [
  'import { Component } from "@framekit/kit/web";',
  "",
  "export function Example() {",
  "  return (",
  "    <Component",
  "      data={data}",
  "      durationMs={1600}",
  '      className="text-xl"',
  "    />",
  "  );",
  "}",
];

/** Placeholder for Pro source: blurred code behind a "Get Pro" call to action. */
export function LockedCode({ name }: { name: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117]">
      <pre
        aria-hidden="true"
        className="m-0 p-4 font-mono text-sm leading-relaxed text-slate-400 blur-[3px] select-none"
      >
        {FAKE_LINES.join("\n")}
      </pre>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/60 p-6 text-center">
        <p className="m-0 text-sm font-medium text-white">
          {name} is part of FrameKit Pro: source, web + Remotion versions and the shadcn registry
          entry.
        </p>
        <Link
          href="/pricing"
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
        >
          Get Pro
        </Link>
      </div>
    </div>
  );
}
