// Reads one release from the GitHub REST API ("Get a release by tag name", "Get the latest
// release"). Browser-safe: the /try page uses it without a token.
// Docs: https://docs.github.com/en/rest/releases/releases

export type Release = {
  tag: string;
  name: string;
  /** Markdown notes; empty when the release has none. */
  body: string;
  /** ISO timestamp, or undefined for a draft. */
  publishedAt?: string;
  /** The release page. */
  url: string;
};

export type ReleaseErrorCode =
  "not_found" | "no_releases" | "rate_limited" | "unauthorized" | "http";

export class ReleaseError extends Error {
  override name = "ReleaseError";
  constructor(
    message: string,
    readonly code: ReleaseErrorCode,
    readonly status?: number,
    /** For rate_limited: when the limit resets. */
    readonly resetAt?: Date,
  ) {
    super(message);
  }
}

export type FetchReleaseOptions = {
  /** "owner/name" */
  repo: string;
  /** A tag, or "latest" for the newest published, non-prerelease release. */
  tag: string;
  /** GITHUB_TOKEN or another token with read access to the repository's contents. */
  token?: string;
  /** API root; GitHub Enterprise Server sets GITHUB_API_URL. */
  apiUrl?: string;
  fetch?: typeof fetch;
};

export const REPO = /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/;

/** "owner/name" from "owner/name", "https://github.com/owner/name(.git)(/...)" or "github.com/owner/name". */
export function parseRepo(input: string): string | undefined {
  const s = input
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
    .replace(/^git@github\.com:/i, "");
  const [owner, name] = s.split(/[/?#]/);
  if (!owner || !name) return undefined;
  const repo = `${owner}/${name.replace(/\.git$/i, "")}`;
  return REPO.test(repo) ? repo : undefined;
}

export async function fetchRelease({
  repo,
  tag,
  token,
  apiUrl = "https://api.github.com",
  fetch: doFetch = fetch,
}: FetchReleaseOptions): Promise<Release> {
  if (!REPO.test(repo))
    throw new ReleaseError(`Not a repository: ${repo} (use owner/name).`, "http");
  const path = tag === "latest" ? "releases/latest" : `releases/tags/${encodeURIComponent(tag)}`;
  const res = await doFetch(`${apiUrl.replace(/\/$/, "")}/repos/${repo}/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.ok) {
    const r = (await res.json()) as {
      tag_name: string;
      name: string | null;
      body: string | null;
      published_at: string | null;
      html_url: string;
    };
    return {
      tag: r.tag_name,
      name: r.name ?? "",
      body: r.body ?? "",
      ...(r.published_at ? { publishedAt: r.published_at } : {}),
      url: r.html_url,
    };
  }

  const remaining = res.headers.get("x-ratelimit-remaining");
  const reset = Number(res.headers.get("x-ratelimit-reset"));
  if ((res.status === 403 || res.status === 429) && (remaining === "0" || res.status === 429)) {
    const resetAt = reset ? new Date(reset * 1000) : undefined;
    throw new ReleaseError(
      `GitHub's API rate limit was reached${
        resetAt ? ` (it resets at ${resetAt.toISOString().slice(11, 16)} UTC)` : ""
      }.${token ? "" : " Set GITHUB_TOKEN for a higher limit."}`,
      "rate_limited",
      res.status,
      resetAt,
    );
  }
  if (res.status === 401) {
    throw new ReleaseError("GitHub rejected the token (401).", "unauthorized", 401);
  }
  if (res.status === 404) {
    throw tag === "latest"
      ? new ReleaseError(
          `${repo} has no published releases${token ? "" : ", or is private"}.`,
          "no_releases",
          404,
        )
      : new ReleaseError(
          `No release with tag ${tag} in ${repo}${token ? "" : " (or the repository is private)"}.`,
          "not_found",
          404,
        );
  }
  throw new ReleaseError(`GitHub answered ${res.status} for ${repo}.`, "http", res.status);
}
