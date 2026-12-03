"use client";
// /try: type a public repository (or pick an example), and its latest release notes play as a
// Changelog video. GitHub is called from the browser; the parser and the Player load only when
// a repository is submitted, so the page itself stays light.
import type { ThemePresetName } from "@framekit/kit/web";
import Link from "next/link";
import { lazy, Suspense, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import {
  exampleIdOf,
  fetchLatestRelease,
  parseRepoInput,
  TRY_EXAMPLES,
  TryError,
  WORKFLOW_YAML,
  type TryRelease,
} from "@/lib/try";

const loadPlayer = () => import("./TryPlayer");
const TryPlayer = lazy(loadPlayer);
const loadParser = () => import("@framekit/cli/changelog");

const FORMATS = [
  { name: "Landscape", size: "landscape", width: 1920, height: 1080 },
  { name: "Square", size: "square", width: 1080, height: 1080 },
  { name: "Vertical", size: "vertical", width: 1080, height: 1920 },
] as const;
type Format = (typeof FORMATS)[number];

type Result = {
  repo: string;
  release: TryRelease;
  /** Props per format. */
  props: Record<Format["size"], Record<string, unknown> & { theme: ThemePresetName }>;
  changes: number;
};

type State =
  | { kind: "idle" }
  | { kind: "loading"; repo: string }
  | { kind: "error"; message: string }
  | { kind: "done"; result: Result };

async function makeVideo(repo: string): Promise<Result> {
  const [release, parser] = await Promise.all([fetchLatestRelease(repo), loadParser()]);
  void loadPlayer();
  const parsed = parser.parseReleaseNotes(release.body, {
    tag: release.tag,
    ...(release.publishedAt ? { date: release.publishedAt } : {}),
    ...(release.name ? { title: release.name } : {}),
  });
  const changes = parsed.sections.reduce((n, s) => n + s.items.length, 0);
  const brand = { productName: repo.split("/")[1]!, theme: "dark" as const, url: release.url };
  const props = Object.fromEntries(
    FORMATS.map((f) => [f.size, parser.toChangelogProps(parsed, { ...brand, size: f.size })]),
  ) as unknown as Result["props"];
  return { repo, release, props, changes };
}

function boxStyle(f: Format): React.CSSProperties {
  return {
    width: "100%",
    maxWidth: f.width > f.height ? "100%" : f.width === f.height ? 560 : 400,
    aspectRatio: `${f.width} / ${f.height}`,
  };
}

export function TryChangelog() {
  const [input, setInput] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [format, setFormat] = useState<Format>(FORMATS[0]);
  const [copied, setCopied] = useState(false);
  const run = useRef(0);
  const inputId = useId();
  const statusId = useId();

  async function submit(value: string) {
    const repo = parseRepoInput(value);
    if (!repo) {
      setState({
        kind: "error",
        message: "Enter a repository as owner/name, e.g. remotion-dev/remotion.",
      });
      track("try_repo_error", { example: "custom", reason: "invalid" });
      return;
    }
    const example = exampleIdOf(repo);
    track("try_repo_submit", { example });
    const id = ++run.current;
    setState({ kind: "loading", repo });
    try {
      const result = await makeVideo(repo);
      if (id !== run.current) return;
      setState({ kind: "done", result });
      track("try_repo_success", { example, empty: result.changes === 0 });
    } catch (err) {
      if (id !== run.current) return;
      const reason = err instanceof TryError ? err.reason : "network";
      setState({
        kind: "error",
        message:
          err instanceof TryError ? err.message : "Something went wrong reading that release.",
      });
      track("try_repo_error", { example, reason });
    }
  }

  async function copyWorkflow() {
    try {
      await navigator.clipboard.writeText(WORKFLOW_YAML);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(input);
        }}
      >
        <label htmlFor={inputId} className="block font-semibold">
          Public GitHub repository
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id={inputId}
            name="repo"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => void loadParser()}
            placeholder="owner/name or https://github.com/owner/name"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={statusId}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 font-mono text-sm focus:border-indigo-500 focus:outline-2 focus:outline-indigo-200"
          />
          <button
            type="submit"
            disabled={state.kind === "loading"}
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            Make the video
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-600">Or try:</span>
          {TRY_EXAMPLES.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                setInput(e.repo);
                void submit(e.repo);
              }}
              onPointerEnter={() => void loadParser()}
              className="rounded-full border border-slate-300 px-3 py-1 font-mono hover:bg-slate-50"
            >
              {e.repo}
            </button>
          ))}
        </div>
      </form>

      <p id={statusId} role="status" aria-live="polite" className="m-0 min-h-6 text-sm">
        {state.kind === "loading" && (
          <span className="text-slate-600">Reading the latest release of {state.repo}…</span>
        )}
        {state.kind === "error" && (
          <span className="text-red-700" data-testid="try-error">
            {state.message}
          </span>
        )}
        {state.kind === "done" && (
          <span className="text-slate-600">
            <a
              href={state.result.release.url}
              className="font-semibold text-indigo-600"
              rel="noreferrer"
            >
              {state.result.repo} {state.result.release.tag}
            </a>
            {state.result.changes === 0
              ? ": no change list in these notes, so the video points to the release page."
              : `: ${state.result.changes} change${state.result.changes === 1 ? "" : "s"} found.`}
          </span>
        )}
      </p>

      {state.kind === "done" && (
        <section className="space-y-4" aria-label="Your changelog video">
          <div
            role="group"
            aria-label="Format"
            className="flex w-fit gap-1 rounded-lg bg-slate-100 p-1"
          >
            {FORMATS.map((f) => (
              <button
                key={f.name}
                type="button"
                aria-pressed={f.name === format.name}
                onClick={() => setFormat(f)}
                className="rounded-md px-3 py-1 text-sm aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:shadow-sm"
              >
                {f.name}
              </button>
            ))}
          </div>
          <div className="flex justify-center rounded-xl bg-slate-950 p-4" data-testid="try-player">
            <div style={boxStyle(format)} className="relative">
              <Suspense
                fallback={<div className="h-full w-full animate-pulse rounded bg-slate-800" />}
              >
                <TryPlayer
                  key={`${state.result.repo}-${format.name}`}
                  props={state.result.props[format.size]}
                  format={format}
                />
              </Suspense>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-4 rounded-xl border border-slate-200 p-6">
        <h2 className="m-0 text-xl font-semibold">Get this for every release</h2>
        <p className="m-0 text-slate-600">
          The FrameKit GitHub Action renders this video in three sizes, with your logo and colors,
          each time you publish a release, and attaches the MP4s to it. Your release notes stay on
          your runner. It needs a Pro or Team license.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/pricing"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
          >
            See pricing
          </Link>
          <button
            type="button"
            onClick={() => void copyWorkflow()}
            className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold hover:bg-slate-50"
          >
            {copied ? "Copied" : "Copy workflow YAML"}
          </button>
          <Link
            href="/automation"
            className="self-center font-semibold text-indigo-600 hover:text-indigo-500"
          >
            How it works →
          </Link>
        </div>
      </section>
    </div>
  );
}
