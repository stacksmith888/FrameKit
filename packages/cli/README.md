# @framekit/cli

FrameKit Automation: turns a GitHub release's notes into an on-brand changelog video, as MP4s in
three sizes plus a poster for each, on your own machine or CI runner.

```sh
framekit render changelog --release v2.4.0 --repo acme/app
framekit render changelog --release v2.4.0 --notes-file CHANGELOG.md   # no GitHub needed
framekit doctor                                                       # what is missing, and how to fix it
```

Output, in `framekit-out/` (or `--out`):

| File                              | What                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `changelog-v<version>-<size>.mp4` | H.264 video per size (landscape 1920×1080, square 1080×1080, vertical 1080×1920) |
| `poster-<size>.png`               | A still of the change list, for release pages and social posts                   |
| `props.json`                      | The video's props (the Changelog template's schema), to review or edit           |
| `props-square.json`               | Only when the square video lists fewer changes (it fits about five)              |

The video templates are part of FrameKit Pro. They are not in this package: the CLI renders a
template bundle you point it at with `--bundle <dir>` or `FRAMEKIT_BUNDLE_DIR`.

## Privacy

Your release notes, metrics, logo and videos never leave the machine the CLI runs on. The CLI
sends nothing to FrameKit except your license key, to check it. It has no analytics or telemetry.

Other network requests, all made only when needed:

- GitHub's API, to read the release (with your `GITHUB_TOKEN` if set);
- Google's Chrome download host, once, to fetch Chrome Headless Shell (about 100 MB) into the
  cache;
- if you set `REMOTION_LICENSE_KEY`, Remotion records a usage event per render against your
  Remotion license (no content). Without it, Remotion sends nothing.

## Release notes it understands

| Style                       | Example                                                     | Read as                                                                                     |
| --------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| GitHub's generated notes    | `* Add X by @alice in https://github.com/o/r/pull/12`       | text, PR #12, author; kind from the first verb (Add, Fix, Improve…) or the category heading |
| Keep a Changelog            | `## [1.4.0] - 2026-11-20` then `### Added`, `### Fixed`…    | Added → feature, Changed/Deprecated → improvement, Removed → breaking, Fixed/Security → fix |
| Conventional-commit bullets | `- feat(api): add X`, `- fix: …`, `- perf: …`, `- feat!: …` | feat → feature, fix → fix, perf/refactor → improvement, `!` → breaking                      |
| release-please              | `* **auth:** support passkeys ([#41](…)) ([9c1d2e3](…))`    | as conventional commits                                                                     |
| Plain bullets               | `- Smaller install size`                                    | other                                                                                       |

A whole `CHANGELOG.md` works: the section of the release's version is used (or the newest one).

Cleaning: links keep their text, PR URLs become `#123`, and images, other URLs, emoji
shortcodes, commit hashes and Markdown go. Dependency bumps, bot PRs and docs/chore/CI/test/
build/style commits are left out. Repeated lines appear once.

In the video, changes are ordered breaking, features, improvements, fixes, other, and cut to
`maxItems` (default 6; the square video shows at most 4) followed by "+ N more". Lines are
shortened at a word boundary to fit. The first breaking change or feature gets its own highlight
scene. Notes with nothing usable make a plain "vX released" video, pointing to the release page.
Nothing is invented.

## Brand: `.framekit.json`

At the repository root (or `--config <path>`). Every field is optional:

```json
{
  "$schema": "./node_modules/@framekit/cli/schema/framekit.schema.json",
  "theme": "dark",
  "logo": "assets/logo.svg",
  "productName": "Acme",
  "accentColor": "#4f46e5",
  "sizes": ["landscape", "square", "vertical"],
  "fps": 30,
  "maxItems": 6,
  "outro": { "text": "Update now", "url": "acme.dev/changelog" }
}
```

| Field         | Default                | Notes                                                                         |
| ------------- | ---------------------- | ----------------------------------------------------------------------------- |
| `theme`       | `light`                | `light`, `dark`, `midnight`, `sunset` or `mono`                               |
| `logo`        | none                   | Relative to the repository root, inside it; SVG, PNG, JPEG or WebP up to 2 MB |
| `productName` | the repository's name  |                                                                               |
| `accentColor` | the theme's            | `#rrggbb`; replaces the theme's primary color                                 |
| `sizes`       | all three              |                                                                               |
| `fps`         | 30                     | 24 to 60; the video's length stays the same                                   |
| `maxItems`    | 6                      | 2 to 6 changes before "+ N more"                                              |
| `outro.text`  | `Update to v<version>` |                                                                               |
| `outro.url`   | the release page       | Shown in the video, without `https://`                                        |

Flags (`--theme`, `--accent`, `--product-name`, `--logo`, `--sizes`, `--fps`, `--max-items`)
override the file. Unknown fields are errors, so typos do not pass silently.
`schema/framekit.schema.json` gives editors completion and checks.

## Environment

See `.env.example` for every variable. In short: `FRAMEKIT_LICENSE_KEY` (your key),
`FRAMEKIT_BUNDLE_DIR` (template bundle), `GITHUB_TOKEN` (private repositories, higher rate
limits), `FRAMEKIT_CACHE_DIR` (browser cache), `FRAMEKIT_RENDER_CONCURRENCY`.

## Speed

One browser renders the sizes one after another, each using every CPU (at most 8; set
`--concurrency` or `FRAMEKIT_RENDER_CONCURRENCY` to change it). A 22-second changelog in all three
sizes took about 90 s on an 8-thread Windows laptop (landscape 35 s, square 20 s, vertical 35 s),
plus about 10 s here for the one-time browser download.

## Remotion license

The videos are rendered with [Remotion](https://www.remotion.dev), which has its own license:
free for individuals and companies of up to 3 people; larger companies need a Remotion Company
License (https://remotion.dev/pricing). Rendering in CI counts as using Remotion.

## Development

```sh
pnpm --filter @framekit/cli build
pnpm --filter @framekit/cli test
pnpm --filter @framekit/cli gen:schema        # after changing src/config/schema.ts
pnpm --filter @framekit/studio build          # a template bundle in apps/studio/build
node packages/cli/dist/bin.js render changelog --release v2.4.0 \
  --notes-file packages/cli/test/fixtures/github-generated.md --bundle apps/studio/build
```

`src/changelog/template-schema.ts` mirrors the Changelog template's schema (the template is Pro
source and never ships in this package); a test fails if the two drift.
