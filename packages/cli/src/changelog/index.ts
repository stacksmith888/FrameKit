// Release notes → Changelog video props. Browser-safe: no Node APIs, only zod.
export { cleanLine, truncate, textLength } from "./clean.js";
export { parseReleaseNotes, versionFromTag, type ReleaseMeta } from "./parse.js";
export {
  displayDate,
  LIMITS,
  MAX_ITEMS,
  selectChanges,
  SIZE_MAX_ITEMS,
  toChangelogProps,
  type BrandOptions,
} from "./props.js";
export {
  changelogPropsSchema,
  THEMES,
  type ChangelogProps,
  type ThemeName,
} from "./template-schema.js";
export {
  CHANGE_KINDS,
  parsedChangelogSchema,
  type ChangeItem,
  type ChangeKind,
  type ChangeSection,
  type ParsedChangelog,
} from "./types.js";
