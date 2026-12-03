import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

const noRemotion = {
  paths: [{ name: "remotion", message: "Only src/remotion/ may import remotion." }],
  patterns: [{ group: ["@remotion/*"], message: "Only src/remotion/ may import @remotion/*." }],
};

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/build/**",
      "**/build-automation/**",
      "packages/cli/templates/**",
      "**/out/**",
      "**/coverage/**",
      "**/test-results/**",
      "**/playwright-report/**",
      "**/.remotion/**",
      "**/.registry/**",
      "apps/docs/public/r/**",
      "**/next-env.d.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    files: ["apps/docs/**/*.{ts,tsx}"],
    plugins: { "@next/next": nextPlugin },
    settings: { next: { rootDir: "apps/docs/" } },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
    },
  },
  // Kit architecture: core and views are pure and framework-agnostic; web never reaches remotion.
  {
    files: ["packages/kit/src/web/**/*.{ts,tsx}", "packages/kit/src/theme/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", noRemotion] },
  },
  {
    files: ["packages/kit/src/{core,views}/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", noRemotion],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random", message: "Use random(seed) from core/random." },
        { object: "Date", property: "now", message: "Views draw from `progress`, not the clock." },
        { object: "performance", property: "now", message: "Views draw from `progress`." },
      ],
      "no-restricted-globals": [
        "error",
        "setTimeout",
        "setInterval",
        "requestAnimationFrame",
        "window",
        "document",
      ],
    },
  },
);
