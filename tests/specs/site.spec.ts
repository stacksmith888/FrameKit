import { expect, test } from "@playwright/test";
import { COMPONENTS, PAID_PLANS } from "./catalog";

const TEMPLATES = [
  "product-launch",
  "stats-recap",
  "changelog",
  "testimonial-reel",
  "year-in-review",
  "milestone-celebration",
  "audiogram",
  "speaker-announcement",
  "feature-spotlight",
  "ai-product-demo",
  "app-preview",
];
const REMOTION_NOTE =
  "Using the Remotion half requires your own Remotion license: free for individuals and companies up to 3 people; larger companies need a Remotion Company License";

test("pricing lists four tiers and the Remotion license note", async ({ page }) => {
  test.skip(!PAID_PLANS, "paid plans are off");
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { level: 1, name: "Pricing" })).toBeVisible();
  for (const [name, price] of <const>[
    ["Free", "$0"],
    ["Personal", "$79"],
    ["Pro", "$149"],
    ["Team", "$349"],
  ]) {
    const tier = page.getByRole("article", { name, exact: true });
    await expect(tier.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(tier).toContainText(price);
  }
  const box = page.getByLabel("Remotion license").first();
  await expect(box).toContainText(REMOTION_NOTE);
  await expect(box.getByRole("link")).toHaveAttribute("href", "https://remotion.dev/pricing");
});

test("paid tiers check out through the server", async ({ page }) => {
  test.skip(!PAID_PLANS, "paid plans are off");
  await page.goto("/pricing");
  for (const tier of ["personal", "pro", "team"]) {
    const button = page.locator(`[data-checkout="${tier}"]`);
    await expect(button).toHaveAttribute("type", "submit");
    const form = page.locator("form", { has: button });
    await expect(form).toHaveAttribute("action", "/api/checkout");
    await expect(form).toHaveAttribute("method", "post");
    await expect(form.locator('input[name="tier"]')).toHaveValue(tier);
  }
});

test("license page covers usage, ownership and redistribution", async ({ page }) => {
  await page.goto("/license");
  await expect(page.getByRole("heading", { level: 1, name: "License" })).toBeVisible();
  await expect(page.getByText("unlimited client projects", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you make is yours" })).toBeVisible();
  await expect(page.getByText("resell or redistribute", { exact: false })).toBeVisible();
  await expect(page.getByLabel("Remotion license")).toContainText(REMOTION_NOTE);
});

test("templates index links every template", async ({ page }) => {
  await page.goto("/templates");
  const hrefs = await page
    .locator('main a[href^="/templates/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect([...new Set(hrefs)].sort()).toEqual(TEMPLATES.map((s) => `/templates/${s}`).sort());
});

for (const slug of TEMPLATES) {
  test(`template page: ${slug}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/templates/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // First paint is the static poster; the Player loads on play.
    const preview = page.getByTestId("template-player");
    await expect(preview).toHaveAttribute("data-live", "false");
    const poster = preview.locator("img");
    await expect(poster).toHaveAttribute("src", `/posters/${slug}-landscape.jpg`);
    expect(await poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole("button", { name: /^Play the / }).click();
    await expect(preview.locator("[data-fk-theme]").first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("schema-table").locator("tbody tr").first()).toBeVisible();
    await expect(page.getByText("npx remotion render", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Download the templates" })).toHaveAttribute(
      "href",
      "/downloads/framekit-templates.zip",
    );

    // Switching format resizes the composition.
    await page.getByRole("button", { name: /^Square/ }).click();
    await expect(page.getByRole("button", { name: /^Square/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(errors).toEqual([]);
  });
}

test.describe("waitlist API", () => {
  test.describe.configure({ mode: "serial" });
  const email = `test-${Date.now()}@example.com`;

  test("adds, dedupes and rejects", async ({ request }) => {
    const add = await request.post("/api/waitlist", { data: { email, source: "test" } });
    expect(add.status()).toBe(200);
    expect(await add.json()).toEqual({ ok: true, status: "added" });

    const again = await request.post("/api/waitlist", { data: { email: email.toUpperCase() } });
    expect(await again.json()).toEqual({ ok: true, status: "exists" });

    const bad = await request.post("/api/waitlist", { data: { email: "nope" } });
    expect(bad.status()).toBe(400);

    const notJson = await request.post("/api/waitlist", {
      headers: { "content-type": "application/json" },
      data: "{",
    });
    expect(notJson.status()).toBe(400);

    const bot = await request.post("/api/waitlist", {
      data: { email: `bot-${Date.now()}@example.com`, website: "http://spam.example" },
    });
    expect(bot.status()).toBe(200);
  });

  test("the form submits", async ({ page }) => {
    await page.goto("/#waitlist");
    const section = page.locator("#waitlist");
    await section.locator("#waitlist-home").fill(`form-${Date.now()}@example.com`);
    await section.locator("form").getByRole("button").click();
    await expect(section.getByRole("status")).toBeVisible();
  });
});

test("sitemap and robots", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of [
    ...(PAID_PLANS ? ["/pricing"] : []),
    "/license",
    ...COMPONENTS.map((c) => `/components/${c.slug}`),
    ...TEMPLATES.map((s) => `/templates/${s}`),
  ]) {
    expect(sitemap).toContain(`${path}</loc>`);
  }
  if (!PAID_PLANS) {
    for (const path of ["/pricing", "/install-pro", "/refunds"]) {
      expect(sitemap).not.toContain(`${path}</loc>`);
    }
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /test/");
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
});

test("open graph images render", async ({ request }) => {
  for (const path of [
    "/opengraph-image",
    "/components/counter/opengraph-image",
    "/templates/changelog/opengraph-image",
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});

test("the public registry serves the free items, and only those", async ({ request }) => {
  const index = await (await request.get("/r/registry.json")).json();
  const names: string[] = index.items.map((i: { name: string }) => i.name);
  const free = COMPONENTS.filter((c) => c.tier === "free").map((c) => c.slug);
  expect(names.sort()).toEqual(["framekit-base", ...free].sort());

  const counter = await (await request.get("/r/counter.json")).json();
  expect(counter.registryDependencies[0]).toMatch(/\/r\/framekit-base\.json$/);
  expect(counter.files.length).toBeGreaterThan(0);

  for (const c of COMPONENTS.filter((c) => c.tier === "pro")) {
    expect((await request.get(`/r/${c.slug}.json`)).status(), c.slug).toBe(404);
  }
});
