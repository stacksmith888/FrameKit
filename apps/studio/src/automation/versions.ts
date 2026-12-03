// The templates in the automation bundle (src/automation/index.tsx registers each one), shipped
// inside @framekit/cli, with the version of their props. Bump a version when its template's props
// change, with the same entry in packages/cli/src/bundle/versions.ts (kept equal by a test).
export const BUNDLE_VERSIONS = {
  changelog: "1.0.0",
  "stats-recap": "1.0.0",
  "year-in-review": "1.0.0",
} as const;

export type BundleSlug = keyof typeof BUNDLE_VERSIONS;
