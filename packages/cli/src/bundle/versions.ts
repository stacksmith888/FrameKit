// The template bundle versions this CLI renders: the ones whose props it knows
// (src/changelog/template-schema.ts). Equal to the studio's src/automation/versions.ts, which a
// test checks.
export const BUNDLE_VERSIONS = {
  changelog: "1.0.0",
  "stats-recap": "1.0.0",
  "year-in-review": "1.0.0",
} as const;

export type BundleSlug = keyof typeof BUNDLE_VERSIONS;
