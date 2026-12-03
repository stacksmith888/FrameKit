// The GitHub REST calls the action makes, with the workflow's token: read the release, upload
// assets (replacing ones of the same name), and update the release notes.
// Docs: https://docs.github.com/en/rest/releases/releases, .../releases/assets

export type GitHubRelease = {
  id: number;
  html_url: string;
  upload_url: string;
  body: string | null;
  assets: { id: number; name: string; browser_download_url: string }[];
};

export class GitHubError extends Error {
  override name = "GitHubError";
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export type GitHubClient = ReturnType<typeof githubClient>;

export function githubClient({
  token,
  repo,
  apiUrl = "https://api.github.com",
  fetch: doFetch = fetch,
}: {
  token: string;
  repo: string;
  apiUrl?: string;
  fetch?: typeof fetch;
}) {
  const api = apiUrl.replace(/\/$/, "");
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  async function call<T>(method: string, url: string, init: RequestInit = {}): Promise<T> {
    const res = await doFetch(url, {
      method,
      ...init,
      headers: { ...headers, ...(init.headers as Record<string, string>) },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      const message = /"message"\s*:\s*"([^"]{0,200})"/.exec(detail)?.[1] ?? "";
      throw new GitHubError(
        `GitHub answered ${res.status} to ${method} ${new URL(url).pathname}${message ? `: ${message}` : ""}`,
        res.status,
      );
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  return {
    releaseByTag: (tag: string) =>
      call<GitHubRelease>("GET", `${api}/repos/${repo}/releases/tags/${encodeURIComponent(tag)}`),

    /** Uploads a file as a release asset, replacing an asset of the same name. */
    async uploadAsset(
      release: GitHubRelease,
      name: string,
      data: Buffer,
      contentType: string,
    ): Promise<string> {
      const existing = release.assets.find((a) => a.name === name);
      if (existing) {
        await call("DELETE", `${api}/repos/${repo}/releases/assets/${existing.id}`);
      }
      const base = release.upload_url.replace(/\{.*\}$/, "");
      const asset = await call<{ browser_download_url: string }>(
        "POST",
        `${base}?name=${encodeURIComponent(name)}`,
        {
          body: new Uint8Array(data),
          headers: { "Content-Type": contentType, "Content-Length": String(data.length) },
        },
      );
      return asset.browser_download_url;
    },

    updateBody: (release: GitHubRelease, body: string) =>
      call<GitHubRelease>("PATCH", `${api}/repos/${repo}/releases/${release.id}`, {
        body: JSON.stringify({ body }),
        headers: { "Content-Type": "application/json" },
      }),
  };
}

const START = "<!-- framekit:video -->";
const END = "<!-- /framekit:video -->";

/** The release notes with the video section added, or replaced if it is already there. */
export function withVideoSection(
  body: string | null,
  video: { poster?: string; video: string; others: { size: string; url: string }[] },
): string {
  const lines = [
    START,
    video.poster
      ? `[![Watch the release video](${video.poster})](${video.video})`
      : `[Watch the release video](${video.video})`,
    ...(video.others.length
      ? ["", `Also: ${video.others.map((o) => `[${o.size}](${o.url})`).join(" · ")}`]
      : []),
    END,
  ];
  const section = lines.join("\n");
  const current = body ?? "";
  const start = current.indexOf(START);
  const end = current.indexOf(END);
  if (start !== -1 && end > start) {
    return current.slice(0, start) + section + current.slice(end + END.length);
  }
  return current.trim() ? `${current.trimEnd()}\n\n${section}\n` : `${section}\n`;
}
