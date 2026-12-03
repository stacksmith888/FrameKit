import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ConfigError, loadConfig, mergeConfig } from "./load.js";
import { brandJsonSchema } from "./schema.js";

let root: string;
beforeEach(() => {
  root = mkdtempSync(path.join(os.tmpdir(), "framekit-config-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const write = (name: string, content: string | Buffer) => {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
};

describe("brand config", () => {
  it("defaults when there is no .framekit.json", async () => {
    const { config, file, logo } = await loadConfig({ root });
    expect(file).toBeUndefined();
    expect(logo).toBeUndefined();
    expect(config).toEqual({
      theme: "light",
      sizes: ["landscape", "square", "vertical"],
      fps: 30,
      maxItems: 6,
    });
  });

  it("reads the file, loads the logo as a data URL, and lets overrides win", async () => {
    write("assets/logo.svg", "<svg/>");
    write(
      ".framekit.json",
      JSON.stringify({
        $schema: "./node_modules/@framekit/cli/schema/framekit.schema.json",
        theme: "midnight",
        logo: "assets/logo.svg",
        productName: "Acme",
        accentColor: "#4f46e5",
        sizes: ["square"],
        outro: { text: "Try it", url: "https://acme.dev" },
      }),
    );
    const { config, logo } = await loadConfig({
      root,
      overrides: {
        theme: "sunset",
        sizes: ["landscape", "vertical"],
        outro: { url: "acme.dev/new" },
      },
    });
    expect(config).toMatchObject({
      theme: "sunset",
      productName: "Acme",
      accentColor: "#4f46e5",
      sizes: ["landscape", "vertical"],
      outro: { text: "Try it", url: "acme.dev/new" },
    });
    expect(logo).toBe(`data:image/svg+xml;base64,${Buffer.from("<svg/>").toString("base64")}`);
  });

  it("ignores empty overrides (unset Action inputs)", () => {
    expect(mergeConfig({ theme: "dark" }, { theme: undefined, productName: "" }).theme).toBe(
      "dark",
    );
  });

  it.each([
    [{ theme: "neon" }, /theme/],
    [{ accentColor: "blue" }, /hex color/],
    [{ sizes: [] }, /sizes/],
    [{ sizes: ["square", "square"] }, /each size once/],
    [{ fps: 120 }, /fps/],
    [{ maxItems: 9 }, /maxItems/],
    [{ colour: "#fff" }, /colour/],
  ])("rejects %j", (file, message) => {
    expect(() => mergeConfig(file)).toThrow(message);
  });

  it("reads a file saved with a byte order mark", async () => {
    write(".framekit.json", String.fromCharCode(0xfeff) + JSON.stringify({ theme: "mono" }));
    expect((await loadConfig({ root })).config.theme).toBe("mono");
  });

  it("reports bad JSON with the file name", async () => {
    write(".framekit.json", "{ theme: dark }");
    await expect(loadConfig({ root })).rejects.toThrow(/\.framekit\.json is not valid JSON/);
  });

  it("requires an explicitly named config file", async () => {
    await expect(loadConfig({ root, configPath: "brand.json" })).rejects.toThrow(/Cannot read/);
  });

  it("requires the logo to exist inside the repository", async () => {
    await expect(loadConfig({ root, overrides: { logo: "missing.png" } })).rejects.toThrow(
      /logo not found: missing\.png/,
    );
    await expect(loadConfig({ root, overrides: { logo: "../outside.png" } })).rejects.toThrow(
      /inside the repository/,
    );
    write("logo.gif", "GIF89a");
    await expect(loadConfig({ root, overrides: { logo: "logo.gif" } })).rejects.toThrow(
      /SVG, PNG, JPEG or WebP/,
    );
    write("big.png", Buffer.alloc(2 * 1024 * 1024 + 1));
    await expect(loadConfig({ root, overrides: { logo: "big.png" } })).rejects.toThrow(/2 MB/);
  });

  it("does not follow a logo symlink out of the repository", async (ctx) => {
    const outside = mkdtempSync(path.join(os.tmpdir(), "framekit-outside-"));
    writeFileSync(path.join(outside, "secret.png"), "x");
    try {
      symlinkSync(path.join(outside, "secret.png"), path.join(root, "logo.png"));
    } catch {
      ctx.skip(); // Windows without symlink rights
    }
    await expect(loadConfig({ root, overrides: { logo: "logo.png" } })).rejects.toThrow(
      ConfigError,
    );
    rmSync(outside, { recursive: true, force: true });
  });

  it("publishes an up-to-date JSON Schema", () => {
    const published = JSON.parse(
      readFileSync(new URL("../../schema/framekit.schema.json", import.meta.url), "utf8"),
    );
    expect(published, "Run pnpm --filter @framekit/cli gen:schema").toEqual(brandJsonSchema());
  });
});
