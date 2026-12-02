import "server-only";
// Read access to the private Pro repository, through the GitHub REST API with a fine-grained
// token (GITHUB_TOKEN). Pro licenses: the user becomes a repository collaborator with "pull"
// (read). Team licenses: when GITHUB_ORG and GITHUB_TEAM_SLUG are set, the user joins that
// organization team (which has read access to the repository) instead.
//
//   GET    /users/{username}                                   existence check (404 = no such user)
//   PUT    /repos/{owner}/{repo}/collaborators/{username}        201 invited, 204 already has access
//   DELETE /repos/{owner}/{repo}/collaborators/{username}        204
//   GET    /repos/{owner}/{repo}/invitations                     pending invitations
//   DELETE /repos/{owner}/{repo}/invitations/{id}               204 (removal does not cancel them)
//   PUT    /orgs/{org}/teams/{team}/memberships/{username}       200 { state: active | pending }
//   DELETE /orgs/{org}/teams/{team}/memberships/{username}       204
import { z } from "zod";
import { env, type ServerEnv } from "./env";

const API = "https://api.github.com";
const API_VERSION = "2026-03-10";

/** GitHub's username rules: 1–39 alphanumerics or single hyphens, not at either end. */
export const githubUsernameSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/, "Not a valid GitHub username")
  .transform((u) => u.toLowerCase());

export type GrantResult = "invited" | "active";

export class GitHubUserNotFound extends Error {
  constructor() {
    super("No GitHub account has that username");
    this.name = "GitHubUserNotFound";
  }
}

export interface GitHubAccess {
  readonly configured: boolean;
  /** Gives `username` read access. Throws GitHubUserNotFound for unknown users. */
  grant(username: string, useTeam: boolean): Promise<GrantResult>;
  /** Removes access and any pending invitation. Succeeds if there was none. */
  revoke(username: string, useTeam: boolean): Promise<void>;
}

type Config = { token: string; repo: string; org?: string; team?: string; fetch?: typeof fetch };

export function githubAccess(config: Config): GitHubAccess {
  const [owner, repo] = config.repo.split("/");
  if (!owner || !repo) throw new Error("GITHUB_REPO must be owner/name");
  const request = async (method: string, path: string, body?: unknown) => {
    const res = await (config.fetch ?? fetch)(`${API}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${config.token}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": API_VERSION,
        "user-agent": "framekit-store",
        ...(body ? { "content-type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return res;
  };
  const fail = (what: string, res: Response): never => {
    throw new Error(`GitHub ${what} answered ${res.status}`);
  };
  const team = (useTeam: boolean) => (useTeam && config.org && config.team ? config : null);

  return {
    configured: true,
    async grant(username, useTeam) {
      const user = await request("GET", `/users/${username}`);
      if (user.status === 404) throw new GitHubUserNotFound();
      if (!user.ok) fail("user lookup", user);
      const t = team(useTeam);
      if (t) {
        const res = await request("PUT", `/orgs/${t.org}/teams/${t.team}/memberships/${username}`, {
          role: "member",
        });
        if (!res.ok) fail("team membership", res);
        const { state } = z.object({ state: z.string() }).parse(await res.json());
        return state === "active" ? "active" : "invited";
      }
      const res = await request("PUT", `/repos/${owner}/${repo}/collaborators/${username}`, {
        permission: "pull",
      });
      if (res.status === 201) return "invited";
      if (res.status === 204) return "active";
      if (res.status === 404) throw new GitHubUserNotFound();
      return fail("add collaborator", res);
    },
    async revoke(username, useTeam) {
      const t = team(useTeam);
      if (t) {
        const res = await request(
          "DELETE",
          `/orgs/${t.org}/teams/${t.team}/memberships/${username}`,
        );
        if (!res.ok && res.status !== 404) fail("remove team membership", res);
        return;
      }
      const res = await request("DELETE", `/repos/${owner}/${repo}/collaborators/${username}`);
      if (!res.ok && res.status !== 404) fail("remove collaborator", res);
      // A pending invitation survives collaborator removal: delete it too.
      for (let page = 1; page <= 10; page++) {
        const list = await request(
          "GET",
          `/repos/${owner}/${repo}/invitations?per_page=100&page=${page}`,
        );
        if (!list.ok) fail("list invitations", list);
        const invitations = z
          .array(z.object({ id: z.number(), invitee: z.object({ login: z.string() }).nullable() }))
          .parse(await list.json());
        for (const inv of invitations) {
          if (inv.invitee?.login.toLowerCase() !== username.toLowerCase()) continue;
          const del = await request("DELETE", `/repos/${owner}/${repo}/invitations/${inv.id}`);
          if (!del.ok && del.status !== 404) fail("delete invitation", del);
        }
        if (invitations.length < 100) break;
      }
    },
  };
}

const unconfigured: GitHubAccess = {
  configured: false,
  async grant() {
    throw new Error("GitHub access is not configured (GITHUB_TOKEN, GITHUB_REPO)");
  },
  async revoke() {
    throw new Error("GitHub access is not configured (GITHUB_TOKEN, GITHUB_REPO)");
  },
};

let override: GitHubAccess | null = null;

export function setGitHubAccessForTests(access: GitHubAccess | null): void {
  override = access;
}

export function getGitHubAccess(e: ServerEnv = env()): GitHubAccess {
  if (override) return override;
  if (!e.GITHUB_TOKEN || !e.GITHUB_REPO) return unconfigured;
  return githubAccess({
    token: e.GITHUB_TOKEN,
    repo: e.GITHUB_REPO,
    org: e.GITHUB_ORG,
    team: e.GITHUB_TEAM_SLUG,
  });
}
