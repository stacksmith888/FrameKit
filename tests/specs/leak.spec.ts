// With paid plans on (NEXT_PUBLIC_PAID_PLANS=on, see apps/docs src/lib/plans.ts), Pro source
// must never be publicly reachable: not in public/, not in the client bundle, not in prerendered
// pages. Without them (the default), everything is free and public: the last tests check that.
// Runs against the production build (`pnpm build` first).
//
// The playground ships minified Pro JavaScript for its live previews (an accepted trade-off), so
// the markers are things minification removes: TypeScript-only source lines of files that only
// Pro items contain, and the registry JSON that carries the full source.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { COMPONENTS } from "./catalog";

const docs = resolve(import.meta.dirname, "../../apps/docs");
const PAID_PLANS = process.env.NEXT_PUBLIC_PAID_PLANS === "on";
const proDir = join(docs, ".registry/pro-out/r");

type Item = { name: string; files: { target: string; content: string }[] };
const readItems = (dir: string): Item[] =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".json") && f !== "registry.json")
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as Item);

function walk(dir: string, keep: (file: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && keep(d.name))
    .map((d) => join(d.parentPath, d.name));
}

/** Source lines that exist only in TypeScript (types are stripped from shipped JavaScript). */
const TS_ONLY = /\b(?:type|interface)\s+\w+|\w\??:\s*(?:string|number|boolean|React\.|readonly)\b/;
function markersOf(content: string): string[] {
  return content
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length >= 30 && !/^(\/\/|\/\*|\*)/.test(l) && TS_ONLY.test(l));
}

test.describe("Pro source never ships publicly", () => {
  test.skip(!PAID_PLANS, "paid plans are off: everything is public");
  test.skip(!existsSync(proDir), "needs the production build (pnpm build)");

  const pro = existsSync(proDir) ? readItems(proDir) : [];
  const free = existsSync(join(docs, "public/r")) ? readItems(join(docs, "public/r")) : [];
  const freeTargets = new Set(free.flatMap((i) => i.files.map((f) => f.target)));
  const proOnly = pro.flatMap((i) => i.files).filter((f) => !freeTargets.has(f.target));
  // A line that also appears in a free item's source is public already.
  const freeSource = free.flatMap((i) => i.files.map((f) => f.content)).join("\n");
  const markers = [
    ...new Set([
      ...proOnly.flatMap((f) => markersOf(f.content)).filter((m) => !freeSource.includes(m)),
      // Registry JSON for a Pro file (it embeds the whole source).
      ...proOnly.map((f) => `"target": "${f.target}"`),
      ...proOnly.map((f) => `"target":"${f.target}"`),
    ]),
  ];

  test("the markers are meaningful", () => {
    expect(pro.length).toBeGreaterThan(10);
    expect(proOnly.length).toBeGreaterThan(pro.length);
    expect(markers.length).toBeGreaterThan(100);
  });

  test("public/ has no Pro registry items or source", () => {
    expect(existsSync(join(docs, "public/downloads/framekit-templates.zip"))).toBe(false);
    const names = new Set(readdirSync(join(docs, "public/r")));
    for (const item of pro) expect(names.has(`${item.name}.json`), item.name).toBe(false);
    const freeIndex = readFileSync(join(docs, "public/r/registry.json"), "utf8");
    for (const item of pro) expect(freeIndex).not.toContain(`"name": "${item.name}"`);
  });

  test("no static asset or prerendered page contains Pro source", () => {
    const files = [
      ...walk(join(docs, "public"), () => true),
      ...walk(join(docs, ".next/static"), () => true),
      ...walk(join(docs, ".next/server/app"), (f) => /\.(html|rsc|body|txt|json)$/.test(f)),
    ];
    expect(files.length).toBeGreaterThan(50);
    const leaks: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const hit = markers.find((m) => text.includes(m));
      if (hit) leaks.push(`${relative(docs, file)}: ${hit.slice(0, 80)}`);
    }
    expect(leaks).toEqual([]);
  });

  test("the marker check catches a leaked item", () => {
    // Guard against a check that can never fail: a Pro item's JSON must trip it.
    const leaked = readFileSync(join(proDir, "kpi-card.json"), "utf8");
    expect(markers.some((m) => leaked.includes(m))).toBe(true);
  });
});

test("Pro registry items are not served without a key", async ({ request }) => {
  test.skip(!PAID_PLANS, "paid plans are off: everything is public");
  expect((await request.get("/r/kpi-card.json")).status()).toBe(404);
  const locked = await request.get("/r/pro/kpi-card.json");
  expect(locked.status()).toBe(401);
  expect((await locked.json()).message).toContain("FRAMEKIT_LICENSE_KEY");
  expect((await request.get("/r/pro/registry.json")).status()).toBe(401);
  expect((await request.get("/r/counter.json")).status()).toBe(200);
});

test.describe("without paid plans", () => {
  test.skip(PAID_PLANS, "paid plans are on");

  test("every component installs from the public registry", async ({ request }) => {
    const index = (await (await request.get("/r/registry.json")).json()) as {
      items: { name: string }[];
    };
    const names = index.items.map((i) => i.name);
    expect(names).toContain("kpi-card");
    expect(names).toHaveLength(COMPONENTS.length + 1); // every component and framekit-base
    const item = (await (await request.get("/r/kpi-card.json")).json()) as Item;
    expect(item.files.some((f) => f.target.endsWith("web/KpiCard.tsx"))).toBe(true);
    expect(existsSync(proDir) ? readItems(proDir) : []).toEqual([]);
  });

  test("the templates download is public", async ({ request }) => {
    const res = await request.get("/downloads/framekit-templates.zip");
    expect(res.status()).toBe(200);
    const zip = await res.body();
    expect(zip.subarray(0, 2).toString()).toBe("PK");
    expect(zip.includes("templates/changelog/schema.ts")).toBe(true);
  });

  test("the paid pages and endpoints answer 404", async ({ page, request }) => {
    for (const path of ["/pricing", "/account", "/install-pro", "/thank-you", "/refunds"]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(404);
    }
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const path of ["/r/pro/kpi-card.json", "/api/license", "/api/account/access"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
    expect((await request.post("/api/checkout", { form: { tier: "pro" } })).status()).toBe(404);
  });
});
