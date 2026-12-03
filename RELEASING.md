# Releasing FrameKit Automation

The manual steps to publish the CLI (with its templates) and the GitHub Action. Everything else
is built and tested by `pnpm check`, `pnpm test:e2e` and CI.

## Before the first release (once)

1. **npm.** Create the `@framekit` scope on npm and an automation token with publish rights.
2. **Public action repository.** Create an empty public repository for the action (the README
   uses `framekit/changelog-video`; change the `uses:` lines in
   `packages/action-changelog/README.md` and `examples/release-video.yml` if the name differs).

## Templates (when a template's props or look change)

The templates ship inside `@framekit/cli` as one Remotion bundle (`packages/cli/templates/`,
copied from the studio's `build-automation/` when the CLI is built), so a template change is a
CLI release. A new template also goes in `apps/studio/src/automation/index.tsx`.

1. Bump the template's version in `apps/studio/src/automation/versions.ts` and the same entry in
   `packages/cli/src/bundle/versions.ts` (a test fails if they differ).
2. Release a CLI (below).

## CLI (`@framekit/cli`)

1. Bump `packages/cli/package.json`'s version; update its README if behavior changed.
2. `pnpm check` and `pnpm test:e2e`.
3. `pnpm build && cd packages/cli && npm pack --dry-run`: check that the file list is `dist/`,
   `schema/`, `templates/` (one bundle with `index.html` and `LICENSE.md`), `README.md`,
   `LICENSE` and `package.json`. `prepack` refuses to pack if the templates were not built.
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
   a user-style check is a scratch repository using `framekit/changelog-video@v1`.

## After a release

- The release's **Release video** run should finish in about three minutes with three MP4s and
  three posters attached. Its job summary shows the posters.
- `status: failed` comes with the CLI's error in the job summary and as a warning annotation.
