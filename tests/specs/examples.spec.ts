import { expect, test } from "@playwright/test";

// The examples gallery (apps/studio/src/examples/catalog.ts), by category.
const EXAMPLES: Record<string, string[]> = {
  "motion-graphics": [
    "channel-intro",
    "kinetic-quote",
    "interview-lower-thirds",
    "event-countdown",
  ],
  "data-viz": ["race-bar-languages", "spreadsheet-kpis", "users-map", "live-weather-api"],
  "product-demos": [
    "saas-launch",
    "screen-recording-explainer",
    "ai-assistant-demo",
    "mobile-app-preview",
  ],
  "social-captions": [
    "captions-word-by-word",
    "captions-char-by-char",
    "tips-listicle",
    "podcast-audiogram",
  ],
  personalized: ["year-in-review-batch", "city-ad-variants"],
};
const ALL = Object.values(EXAMPLES).flat();

test("the gallery lists every example with its poster, grouped by category", async ({ page }) => {
  await page.goto("/examples");
  await expect(page.getByRole("heading", { level: 1, name: "Examples" })).toBeVisible();
  const cards = page.locator("main a[href^='/examples/']");
  await expect(cards).toHaveCount(ALL.length);
  for (const id of ALL) {
    const poster = page.locator(`a[href="/examples/${id}"] img`);
    await expect(poster).toHaveAttribute("src", new RegExp(`/examples/posters/${id}-`));
    // Posters below the fold load lazily: bring each into view first.
    await poster.scrollIntoViewIfNeeded();
    await expect
      .poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(
    page.getByRole("heading", { level: 2, name: "Motion graphics and kinetic typography" }),
  ).toBeVisible();
});

test("the category filter shows one category at a time", async ({ page }) => {
  await page.goto("/examples");
  const cards = page.locator("main a[href^='/examples/']");
  for (const [category, ids] of Object.entries(EXAMPLES)) {
    await page.locator(`label:has(#ex-${category})`).click();
    await expect(cards.filter({ visible: true })).toHaveCount(ids.length);
    for (const card of await cards.filter({ visible: true }).all()) {
      await expect(card).toHaveAttribute("data-ex-category", category);
    }
  }
  await page.locator("label:has(#ex-all)").click();
  await expect(cards.filter({ visible: true })).toHaveCount(ALL.length);
});

test("hovering or focusing a card loads its silent preview clip", async ({ page }) => {
  await page.goto("/examples");
  const card = page.locator('a[href="/examples/event-countdown"]');
  const video = card.locator("video");
  await expect(video).toHaveAttribute("preload", "none");
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  // Chromium builds without H.264 can't play it, so check the clip is requested.
  const clip = page.waitForRequest((r) =>
    r.url().endsWith("/examples/previews/event-countdown.mp4"),
  );
  await card.hover();
  await clip;

  const other = page.locator('a[href="/examples/channel-intro"]');
  const clip2 = page.waitForRequest((r) =>
    r.url().endsWith("/examples/previews/channel-intro.mp4"),
  );
  await other.focus();
  await clip2;
});

test.describe("an example page", () => {
  test("shows the poster first, then plays in the Remotion Player", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/examples/kinetic-quote");
    await expect(page.getByRole("heading", { level: 1, name: "Kinetic quote" })).toBeVisible();
    const player = page.getByTestId("example-player");
    await expect(player).toHaveAttribute("data-live", "false");
    await expect(player.locator("img")).toHaveAttribute(
      "src",
      "/examples/posters/kinetic-quote-vertical.webp",
    );
    // Two sizes: the switcher changes the poster.
    await page.getByRole("button", { name: /16:9/ }).click();
    await expect(player.locator("img")).toHaveAttribute(
      "src",
      "/examples/posters/kinetic-quote-landscape.webp",
    );
    await page.getByRole("button", { name: "Play the Kinetic quote example" }).click();
    await expect(player.locator("[data-fk-theme]").first()).toBeVisible({ timeout: 15_000 });
    expect(errors).toEqual([]);
  });

  test("has the source in tabs, each with a working copy button", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/examples/event-countdown");
    const tabs = page.getByRole("tablist", { name: "Source files" });
    await expect(tabs.getByRole("tab")).toHaveText(["index.tsx", "schema.ts", "props.json"]);
    await expect(tabs.getByRole("tab", { name: "index.tsx" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByRole("tabpanel")).toContainText("@framekit/kit/remotion");

    // Keyboard: the arrow keys move between tabs.
    await tabs.getByRole("tab", { name: "index.tsx" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.getByRole("tab", { name: "schema.ts" })).toBeFocused();
    await expect(page.getByRole("tabpanel")).toContainText("z.object");

    await tabs.getByRole("tab", { name: "props.json" }).click();
    const panel = page.getByRole("tabpanel");
    await panel.getByRole("button", { name: /^Copy/ }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(JSON.parse(copied)).toMatchObject({ brand: "Tidepool 3.0", countFrom: 10 });
  });

  test("links the components it uses, and offers a remix in the playground", async ({ page }) => {
    await page.goto("/examples/interview-lower-thirds");
    await expect(page.getByRole("link", { name: "LowerThird", exact: true })).toHaveAttribute(
      "href",
      "/components/lower-third",
    );
    await expect(page.getByRole("link", { name: /Remix the LowerThird/ })).toHaveAttribute(
      "href",
      "/playground?item=lower-third",
    );
    await expect(
      page.getByText("pnpm examples:render interview-lower-thirds").first(),
    ).toBeVisible();
  });
});

test("an API example plays its recorded response in the Player, offline", async ({ page }) => {
  // The page must not call the weather API: the Player uses the catalog's offlineProps.
  const api: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("api.open-meteo.com")) api.push(r.url());
  });
  await page.goto("/examples/live-weather-api");
  await page.getByRole("button", { name: "Play the Live weather forecast example" }).click();
  const player = page.getByTestId("example-player");
  await expect(player.getByText("Recorded forecast from Dec 3, 2026")).toBeVisible({
    timeout: 15_000,
  });
  expect(api).toEqual([]);
});

test("a CSV example reads its file in the Player and shows the CSV in the source", async ({
  page,
}) => {
  await page.goto("/examples/spreadsheet-kpis");
  const tabs = page.getByRole("tablist", { name: "Source files" });
  await tabs.getByRole("tab", { name: "metrics.csv" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("month,revenue_starter");
  const csv = page.waitForResponse((r) =>
    r.url().endsWith("/example-data/spreadsheet-kpis/metrics.csv"),
  );
  await page.getByRole("button", { name: "Play the Spreadsheet KPIs example" }).click();
  expect((await csv).status()).toBe(200);
  await expect(page.getByTestId("example-player").getByText("From metrics.csv")).toBeVisible({
    timeout: 15_000,
  });
});

test("template pages and examples link each other", async ({ page }) => {
  await page.goto("/templates/app-preview");
  const used = page.getByRole("region", { name: "Used in examples" });
  await used.getByRole("link", { name: "Mobile app preview" }).click();
  await expect(page).toHaveURL(/\/examples\/mobile-app-preview$/);
  await expect(page.getByRole("link", { name: "app-preview", exact: true })).toHaveAttribute(
    "href",
    "/templates/app-preview",
  );
});

test("a video example plays its recording in the Player", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/examples/screen-recording-explainer");
  const clip = page.waitForRequest((r) =>
    r.url().includes("/example-data/screen-recording-explainer/recording.mp4"),
  );
  await page.getByRole("button", { name: "Play the Screen recording explainer example" }).click();
  await clip;
  expect(errors).toEqual([]);
});

test("a batch example shows sample outputs, its data and the batch command", async ({ page }) => {
  await page.goto("/examples/year-in-review-batch");
  const section = page.getByRole("region", { name: "One video per row" });
  const samples = section.getByRole("list", { name: "Sample outputs" }).getByRole("img");
  await expect(samples).toHaveCount(3);
  await expect(samples.first()).toHaveAttribute("alt", "The video for Amara L.");
  const table = section.getByRole("table", { name: "The first rows of customers.csv" });
  await expect(table.getByRole("columnheader")).toHaveText([
    "id",
    "name",
    "visits",
    "favorite_drink",
    "top_month",
    "total_points",
  ]);
  await expect(table.getByRole("row")).toHaveCount(7);
  await expect(section.getByText("…and 44 more rows.")).toBeVisible();
  await expect(
    section.getByText("pnpm examples:batch year-in-review-batch --limit 10").first(),
  ).toBeVisible();
  await expect(section.getByRole("link", { name: "Remotion Company License" })).toHaveAttribute(
    "href",
    "https://remotion.dev/pricing",
  );
});

test("the gallery is linked from the nav, the home page and component pages", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Examples" }),
  ).toHaveAttribute("href", "/examples");
  await page.getByRole("link", { name: "See examples" }).click();
  await expect(page).toHaveURL(/\/examples$/);

  await page.goto("/components/kinetic-headline");
  const used = page.getByRole("region", { name: "Used in examples" });
  await expect(used.getByRole("link", { name: "Kinetic quote" })).toHaveAttribute(
    "href",
    "/examples/kinetic-quote",
  );
});
