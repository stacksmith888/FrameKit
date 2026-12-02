import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildThemeCss } from "./css.js";
import { presetNames, presets } from "./presets.js";
import { resolveTheme, themeToCssVars } from "./vars.js";

describe("theme", () => {
  it("ships exactly the 5 presets", () => {
    expect(presetNames).toEqual(["light", "dark", "midnight", "sunset", "mono"]);
    for (const name of presetNames) expect(presets[name].name).toBe(name);
  });

  it("every preset sets the same variables, all non-empty", () => {
    const keys = Object.keys(themeToCssVars("light")).sort();
    for (const name of presetNames) {
      const vars = themeToCssVars(name);
      expect(Object.keys(vars).sort()).toEqual(keys);
      for (const v of Object.values(vars)) expect(v).toMatch(/\S/);
    }
  });

  it("resolveTheme accepts a name or an object", () => {
    expect(resolveTheme("dark")).toBe(presets.dark);
    expect(resolveTheme(presets.sunset)).toBe(presets.sunset);
    expect(resolveTheme()).toBe(presets.light);
  });

  it("framekit.css is up to date with the presets (run `pnpm gen:css`)", () => {
    const onDisk = readFileSync(new URL("./framekit.css", import.meta.url), "utf8");
    expect(onDisk.replace(/\r\n/g, "\n")).toBe(buildThemeCss());
  });
});
