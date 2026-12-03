# Releasing FrameKit Automation

The manual steps to publish the CLI, the template bundles and the GitHub Action. Everything else
is built and tested by `pnpm check`, `pnpm test:e2e` and CI.

## Before the first release (once)

1. **FrameKit's public address.** There is no production domain yet. When there is one, set it
   as the docs deployment's URL and give it to buyers as `api-url` / `FRAMEKIT_API_URL` (the
   license email and the action README say where to find it). The CLI has no built-in default,
   so nothing points at a guessed address.
2. **npm.** Create the `@framekit` scope on npm and an automation token with publish rights.
3. **Public action repository.** Create an empty public repository for the action (the README
   uses `framekit/changelog-video`; change the `uses:` lines in
   `packages/action-changelog/README.md` and `examples/release-video.yml` if the name differs).
4. **Dogfooding secret.** In this repository: create a Team license for FrameKit itself in the
   store (or a sandbox one against a staging deployment), then add it as the Actions secret
   `FRAMEKIT_TEST_LICENSE_KEY` and FrameKit's address as the Actions variable `FRAMEKIT_API_URL`
   (Settings → Secrets and variables → Actions). `.github/workflows/release-video.yml` uses
   them. Revoke and replace the key if it ever shows up anywhere else; it is masked in logs.

## Template bundles (when a template's props or look change)

1. Bump the template's version in `apps/studio/src/automation/versions.ts` and the same entry in
   `packages/cli/src/bundle/versions.ts` (a test fails if they differ). Released CLIs keep
   getting the version they were built for, so older versions must stay on the server.
2. `pnpm build` (studio `build-automation/`), then `pnpm --filter @framekit/docs gen`, which
   packs `.registry/pro-out/bundles/<slug>@<version>.tgz` and its checksum manifest.
3. Deploy the docs app. `GET /api/pro/bundles/<slug>@<version>.tgz` serves it to valid keys.
4. Release a CLI (below) that asks for the new version.

## CLI (`@framekit/cli`)

1. Bump `packages/cli/package.json`'s version; update its README if behavior changed.
2. `pnpm check` and `pnpm test:e2e`.
3. `pnpm --filter @framekit/cli build && cd packages/cli && npm pack --dry-run`: check that the
   file list is only `dist/`, `schema/`, `README.md`, `LICENSE` and `package.json`
   (`src/leak.test.ts` already fails on template code).
4. `npm publish --access public` from `packages/cli`, with the npm token.

## GitHub Action

The action runs the CLI version it was built with, so release the CLI first.

1. Bump `packages/action-changelog/package.json`'s version (semver: a new input is a minor, a
   changed default or removed input is a major).
2. `pnpm --filter @framekit/action-changelog test`.
3. Dry run, which builds `dist/`, checks it holds no template code, and commits and tags in a
   temporary clone without pushing:

   ```sh
   ACTION_REPO=git@github.com:framekit/changelog-video.git pnpm --filter @framekit/action-changelog publish:action
   ```

4. Same command with `-- --push`: pushes the commit, the `v1.x.y` tag and moves `v1`.
5. On the action repository, publish a GitHub release for `v1.x.y` (tick "Publish this Action to
   the GitHub Marketplace" the first time, and accept the Marketplace agreement).
6. Check it: run **Release video** in this repository (Actions → Release video → Run workflow,
   with an existing tag). It runs `./packages/action-changelog` with the CLI from this checkout;
   a buyer-style check is a scratch repository using `framekit/changelog-video@v1`.

## After a release

- The release's **Release video** run should finish in about three minutes with three MP4s and
  three posters attached. Its job summary shows the posters.
- `status: skipped` means FrameKit was unreachable from the runner; `failed` with "not in plan"
  or "revoked" means the test license needs replacing.
