// Publishes the action to its public repository (the one people `uses:`), as described in
// RELEASING.md: builds dist/, copies the action's public files into a clone of that repository,
// commits, tags v<version> and moves the v<major> tag to it.
//
//   ACTION_REPO=git@github.com:<owner>/framekit-changelog-action.git pnpm publish:action
//   ... --push      to push the commit and the tags (without it, nothing leaves this machine)
//
// Only action.yml, dist/, README.md and LICENSE are published: dist/ holds this action's code
// and the Actions toolkit, never template code (the templates are downloaded at run time with a
// license key). The check below refuses to publish if that ever changes.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const push = process.argv.includes("--push");
const repo = process.env.ACTION_REPO;
if (!repo) {
  console.error("Set ACTION_REPO to the public action repository's git URL (see RELEASING.md).");
  process.exit(2);
}
const { version } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`Bad version ${version}`);
const major = `v${version.split(".")[0]}`;
const tag = `v${version}`;

const git = (args, cwd) =>
  execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();

execFileSync(process.execPath, ["scripts/build.mjs"], { cwd: root, stdio: "inherit" });

// No template code in what is published.
const bundle = readFileSync(path.join(root, "dist", "index.mjs"), "utf8");
for (const marker of ["@framekit/studio", "registerRoot", "ChangelogVideo", "remotion/"]) {
  if (bundle.includes(marker))
    throw new Error(`dist/index.mjs contains "${marker}": refusing to publish.`);
}

const work = mkdtempSync(path.join(os.tmpdir(), "framekit-action-"));
try {
  git(["clone", "--quiet", repo, work]);
  if (git(["tag", "--list", tag], work))
    throw new Error(`${tag} is already published: bump the version.`);
  for (const entry of readdirSync(work))
    if (entry !== ".git") rmSync(path.join(work, entry), { recursive: true });
  for (const file of ["action.yml", "README.md", "LICENSE", "dist"]) {
    const from = path.join(root, file);
    if (!existsSync(from)) throw new Error(`${file} is missing.`);
    cpSync(from, path.join(work, file), { recursive: true });
  }
  git(["add", "--all"], work);
  git(["commit", "--quiet", "--allow-empty", "-m", `FrameKit Changelog Video ${tag}`], work);
  git(["tag", "-a", tag, "-m", tag], work);
  git(["tag", "-fa", major, "-m", `${major} (${tag})`], work);
  console.log(`Committed and tagged ${tag} and ${major} in ${work}.`);
  if (push) {
    git(["push", "--quiet", "origin", "HEAD"], work);
    git(["push", "--quiet", "origin", tag], work);
    git(["push", "--quiet", "--force", "origin", major], work);
    console.log(
      `Pushed. Next: publish the release ${tag} on GitHub (Marketplace), see RELEASING.md.`,
    );
  } else {
    console.log("Dry run: nothing pushed. Run again with --push to publish.");
  }
} finally {
  if (push) rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
