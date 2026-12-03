# FrameKit Changelog Video

A GitHub Action that turns each release into on-brand changelog videos: an MP4 in each size
(landscape 1920×1080, square 1080×1080, vertical 1080×1920) plus a poster image, attached to the
release and uploaded as a workflow artifact. It needs a FrameKit Pro or Team license key.

## Usage

`.github/workflows/release-video.yml`:

```yaml
name: Release video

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
          license-key: ${{ secrets.FRAMEKIT_LICENSE_KEY }}
          api-url: https://<FrameKit address from your license email>
          tag: ${{ inputs.tag }} # empty on `release`: the published release is used
```

Store the key as a repository secret named `FRAMEKIT_LICENSE_KEY`
(Settings → Secrets and variables → Actions). Brand the video with a `.framekit.json` at the
repository root (theme, logo, accent color, sizes…): see the
[`@framekit/cli` README](https://www.npmjs.com/package/@framekit/cli#brand-framekitjson).

## Inputs

| Input                 | Default                | What                                                                                     |
| --------------------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| `license-key`         | (required)             | Your FrameKit license key. Use a secret; it is masked in logs.                           |
| `api-url`             | none                   | FrameKit's address, for the license check and the template download.                     |
| `tag`                 | the triggering release | The release tag to render (for `workflow_dispatch`).                                     |
| `sizes`               | `.framekit.json`'s     | Comma-separated: `landscape,square,vertical`.                                            |
| `config-path`         | `.framekit.json`       | Brand config, relative to the repository root.                                           |
| `upload-to-release`   | `true`                 | Attach the videos and posters to the release (replacing earlier ones of the same name).  |
| `upload-artifact`     | `true`                 | Upload videos, posters and `props.json` as an artifact named `framekit-<tag>`.           |
| `update-release-body` | `false`                | Add the landscape poster, linked to its video, to the release notes. Re-runs replace it. |
| `fail-on-error`       | `false`                | Fail the job when no video is made. By default problems are warnings.                    |
| `github-token`        | `${{ github.token }}`  | Reads the release and uploads assets (needs `contents: write` to upload).                |

## Outputs

| Output        | What                                                                     |
| ------------- | ------------------------------------------------------------------------ |
| `status`      | `rendered`, `skipped` (FrameKit unreachable, nothing cached) or `failed` |
| `videos`      | JSON array of `{ size, path, url }` (`url` when attached to the release) |
| `posters`     | JSON array of `{ size, path, url }`                                      |
| `props-path`  | Path of `props.json`, the video's content                                |
| `release-url` | The release page                                                         |
| `artifact-id` | The uploaded artifact's ID                                               |

The job summary shows each size with its poster.

## Your release is never blocked

By default nothing this action does fails your workflow: a bad key, FrameKit being down, an
upload refused, all become warning annotations, and the outputs say what happened
(`status: skipped` or `failed`). Set `fail-on-error: true` to fail the job instead. If FrameKit
is unreachable, the cached template from an earlier run is used.

## Speed and caching

The first run installs `@framekit/cli` and downloads Chrome Headless Shell (about 100 MB) and the
template. They are kept with `actions/cache` (key per OS, CLI version and template checksum), so
later runs skip those downloads. Rendering three sizes of a typical changelog takes about two to
three minutes on `ubuntu-latest`. Use `sizes: landscape` to render one.

## Privacy

Your release notes, logo and videos never leave the runner, except where you send them: the
release assets and the artifact go to your own GitHub repository. FrameKit receives only your
license key, to check it and send the template. There is no analytics or telemetry. The renderer
loads the Inter and JetBrains Mono fonts from Google Fonts (font files only).

## Remotion license

The videos are rendered with [Remotion](https://www.remotion.dev), which has its own license:
free for individuals and companies of up to 3 people; others need a Company License
(https://remotion.dev/pricing). Rendering in CI counts as using Remotion.

## License

The action's code is MIT. The video templates are part of FrameKit Pro and are downloaded with
your license key; they are not in this repository.
