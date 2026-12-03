// The template bundles FrameKit Automation renders (GET /api/pro/bundles/<slug>@<version>.tgz).
// Bump a version when its template's props change: the CLI asks for the version whose props it
// knows (packages/cli/src/bundle/versions.ts, kept equal by a test), so released CLIs keep
// working while the server still holds their version.
export const BUNDLE_VERSIONS = {
  changelog: "1.0.0",
  "stats-recap": "1.0.0",
} as const;

export type BundleSlug = keyof typeof BUNDLE_VERSIONS;
