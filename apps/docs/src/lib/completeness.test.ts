// Every catalog item is registered everywhere it has to be: docs page, registry item, schema,
// playground loaders, Studio composition, poster, tests and CI. The step list is
// docs/internal/component-checklist.md; this test is its safety net.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPONENT_PROPS, type ComponentName } from "@framekit/kit/schemas";
import { demoBySlug } from "@framekit/studio/demos";
import { PRESENTATION } from "@framekit/studio/props";
import { TEMPLATES } from "@framekit/studio/templates";
import { TEMPLATE_META } from "@framekit/studio/templates/meta";
import { describe, expect, it } from "vitest";
import props from "../generated/props.json";
import { REMOTION_LOADERS, TEMPLATE_LOADERS, WEB_LOADERS } from "../playground/loaders";
import { SPEC_LOADERS, TEMPLATE_SCHEMA_LOADERS } from "../playground/schema-loaders";
import { catalog } from "./catalog";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const read = (path: string) => readFileSync(join(root, path), "utf8");
const kit = (path: string) => join(root, "packages/kit/src", path);
const e2eCatalog = read("tests/specs/catalog.ts");
const siteSpec = read("tests/specs/site.spec.ts");
const ci = read(".github/workflows/ci.yml");
const studioPackage = JSON.parse(read("apps/studio/package.json")) as {
  scripts: Record<string, string>;
  exports: Record<string, string>;
};
const rootPackage = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
const readme = read("README.md");

describe.each(catalog.map((c) => [c.slug, c] as const))("component %s", (slug, c) => {
  const name = c.name as ComponentName;

  it("has the kit files the registry item is built from", () => {
    for (const f of [`views/${name}View.tsx`, `web/${name}.tsx`, `remotion/${name}.tsx`]) {
      expect(existsSync(kit(f)), f).toBe(true);
    }
  });

  it("has a schema, a props table and playground loaders", () => {
    expect(COMPONENT_PROPS[name], "COMPONENT_PROPS").toBeDefined();
    expect(
      (props as Record<string, unknown>)[name],
      "generated/props.json (pnpm gen)",
    ).toBeDefined();
    expect(WEB_LOADERS[name], "WEB_LOADERS").toBeTypeOf("function");
    expect(REMOTION_LOADERS[name], "REMOTION_LOADERS").toBeTypeOf("function");
    expect(SPEC_LOADERS[name], "SPEC_LOADERS").toBeTypeOf("function");
  });

  it("has a Studio composition (the demo) and a props presentation", () => {
    expect(demoBySlug[slug]?.component).toBe(name);
    expect(PRESENTATION[name], "PRESENTATION").toBeDefined();
  });

  it("has a poster, an e2e entry and a README row", () => {
    expect(existsSync(join(root, `apps/docs/public/posters/components/${slug}.jpg`))).toBe(true);
    expect(e2eCatalog).toContain(`slug: "${slug}"`);
    expect(readme).toContain(name);
  });
});

describe.each(TEMPLATE_META.map((t) => [t.slug, t] as const))("template %s", (slug, t) => {
  it("is a Studio template with three compositions", () => {
    expect(TEMPLATES.map((x) => x.id)).toContain(t.id);
    expect(studioPackage.exports[`./templates/${slug}`]).toBeDefined();
  });

  it("has playground loaders", () => {
    expect(TEMPLATE_LOADERS[slug], "TEMPLATE_LOADERS").toBeTypeOf("function");
    expect(TEMPLATE_SCHEMA_LOADERS[slug], "TEMPLATE_SCHEMA_LOADERS").toBeTypeOf("function");
  });

  it("has a render script, a CI render, posters, a page test and a README row", () => {
    expect(studioPackage.scripts[`render:${t.script}`]).toContain(t.id);
    expect(rootPackage.scripts[`render:${t.script}`]).toBeDefined();
    expect(ci).toMatch(new RegExp(`template: ${t.script}, format:`));
    for (const f of ["vertical", "square", "landscape"]) {
      expect(existsSync(join(root, `apps/docs/public/posters/${slug}-${f}.jpg`)), f).toBe(true);
    }
    expect(siteSpec).toContain(`"${slug}"`);
    expect(readme).toContain(t.id);
  });
});

describe("third-party notices", () => {
  it("the kit package ships the same THIRD_PARTY_NOTICES.md as the repo root", () => {
    expect(read("packages/kit/THIRD_PARTY_NOTICES.md")).toBe(read("THIRD_PARTY_NOTICES.md"));
  });
});
