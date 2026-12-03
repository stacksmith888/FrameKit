// /try: a public repository's latest release, read from GitHub in the visitor's browser and
// turned into Changelog video props by the same parser the CLI uses (@framekit/cli/changelog).
// Nothing about the repository reaches FrameKit: the request goes from the browser to GitHub,
// and analytics name a repository only when it is one of the examples below.

/** Prefilled examples (public repositories with regular releases). */
export const TRY_EXAMPLES = [
  { id: "remotion", repo: "remotion-dev/remotion", label: "Remotion" },
  { id: "tailwindcss", repo: "tailwindlabs/tailwindcss", label: "Tailwind CSS" },
  { id: "nextjs", repo: "vercel/next.js", label: "Next.js" },
] as const;
export type TryExampleId = (typeof TRY_EXAMPLES)[number]["id"];

export type TryErrorReason =
  "invalid" | "not_found" | "no_releases" | "rate_limited" | "network" | "empty";

export class TryError extends Error {
  override name = "TryError";
  constructor(
    readonly reason: TryErrorReason,
    message: string,
  ) {
    super(message);
  }
}

/** "owner/name" from "owner/name", "github.com/owner/name", or a GitHub URL; else undefined. */
export function parseRepoInput(input: string): string | undefined {
  const text = input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/[?#].*$/, "");
  const match = /^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})(?:\/.*)?$/.exec(
    text,
  );
  if (!match || match[2] === "." || match[2] === "..") return undefined;
  return `${match[1]}/${match[2]}`;
}

/** The example a repository is, for analytics (other repositories are "custom"). */
export function exampleIdOf(repo: string): TryExampleId | "custom" {
  return TRY_EXAMPLES.find((e) => e.repo.toLowerCase() === repo.toLowerCase())?.id ?? "custom";
}

export type TryRelease = {
  tag: string;
  name: string;
  body: string;
  url: string;
  publishedAt?: string;
};

type GitHubRelease = {
  tag_name: string;
  name: string | null;
  body: string | null;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
};

/**
 * The newest published release that is not a pre-release (else the newest one), in one request
 * (GET /repos/{repo}/releases). GitHub allows 60 unauthenticated requests an hour per address.
 */
export async function fetchLatestRelease(
  repo: string,
  doFetch: typeof fetch = fetch,
  now = Date.now(),
): Promise<TryRelease> {
  let res: Response;
  try {
    res = await doFetch(`https://api.github.com/repos/${repo}/releases?per_page=10`, {
      headers: { Accept: "application/vnd.github+json" },
    });
  } catch {
    throw new TryError(
      "network",
      "GitHub could not be reached. Check your connection and try again.",
    );
  }
  if (res.status === 404) {
    throw new TryError("not_found", `${repo} was not found on GitHub, or it is private.`);
  }
  if (
    res.status === 429 ||
    (res.status === 403 &&
      (res.headers.get("x-ratelimit-remaining") === "0" ||
        /rate limit/i.test(await res.text().catch(() => ""))))
  ) {
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    const minutes =
      Number.isFinite(reset) && reset > 0
        ? Math.max(1, Math.ceil((reset * 1000 - now) / 60_000))
        : undefined;
    throw new TryError(
      "rate_limited",
      `GitHub's limit of 60 requests an hour from your network is used up.${
        minutes
          ? ` Try again in ${minutes} minute${minutes === 1 ? "" : "s"},`
          : " Try again later,"
      } or pick an example below.`,
    );
  }
  if (!res.ok)
    throw new TryError("network", `GitHub answered ${res.status}. Try again in a moment.`);

  const list = (await res.json()) as GitHubRelease[];
  const published = list.filter((r) => !r.draft);
  const release = published.find((r) => !r.prerelease) ?? published[0];
  if (!release) {
    throw new TryError(
      "no_releases",
      `${repo} has no releases yet: the video is made from release notes.`,
    );
  }
  return {
    tag: release.tag_name,
    name: release.name ?? "",
    body: release.body ?? "",
    url: release.html_url,
    ...(release.published_at ? { publishedAt: release.published_at } : {}),
  };
}

/** The workflow a visitor copies: the GitHub Action, on every published release. */
export const WORKFLOW_YAML = `name: Release video

on:
  release:
    types: [published]
  workflow_dispatch:
    inputs:
      tag:
        description: Release tag to render (e.g. v2.4.0)
        required: true

permissions:
  contents: write # attach the videos to the release

jobs:
  video:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      # For .framekit.json and your logo. Not needed if you use neither.
      - uses: actions/checkout@v7
      - uses: framekit/changelog-video@v1
        with:
          license-key: \${{ secrets.FRAMEKIT_LICENSE_KEY }}
          api-url: https://<FrameKit address from your license email>
          tag: \${{ inputs.tag }} # empty on \`release\`: the published release is used
`;
