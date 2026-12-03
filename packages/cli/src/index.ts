// @framekit/cli as a library (the GitHub Action uses this). The browser-safe parts are also
// exported on their own: @framekit/cli/changelog and @framekit/cli/github.
export * from "./changelog/index.js";
export { main } from "./cli.js";
export {
  renderChangelog,
  type ChangelogOptions,
  type ChangelogResult,
} from "./commands/changelog.js";
export { ConfigError, loadConfig, type LoadedConfig } from "./config/load.js";
export {
  brandConfigSchema,
  brandJsonSchema,
  SIZES,
  type BrandConfig,
  type BrandConfigInput,
  type SizeName,
} from "./config/schema.js";
export { doctor, type Check } from "./doctor.js";
export { fetchRelease, parseRepo, ReleaseError, type Release } from "./github/release.js";
export { checkLicense, LicenseError, type LicenseInfo } from "./license.js";
export { createLogger, type Logger } from "./log.js";
export { cacheDir, ensureCachedBrowser } from "./render/browser.js";
export { defaultConcurrency, renderTemplate, type RenderedSize } from "./render/render.js";
