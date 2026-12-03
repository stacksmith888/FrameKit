import { expect, test } from "@playwright/test";

test("home shows the counter on web and in the Remotion Player", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Animated components for your site and your videos",
  );
  await expect(page.getByRole("heading", { name: "One component. Web and video." })).toBeVisible();

  // Before the visitor scrolls, the video side is a still (no Player, no Remotion download).
  const video = page.getByTestId("counter-video");
  await expect(video).toHaveAttribute("data-live", "false");
  await expect(video.locator("img")).toHaveAttribute("src", "/posters/counter-showcase.jpg");

  // Web adapter: counts up to the final value once in view (0.3 s delay + 2 s).
  const web = page.locator("figure").first().locator("[data-fk-value]");
  await web.scrollIntoViewIfNeeded();
  await expect(web).toHaveText("$128,400", { timeout: 10_000 });

  // Scrolling to it loads the Remotion Player, which renders the same component.
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveAttribute("data-live", "true");
  await expect(video.locator("[data-fk-value]")).toBeVisible();
});

test("reduced motion shows the final value immediately", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("figure").first().locator("[data-fk-value]")).toHaveText("$128,400", {
    timeout: 1_000,
  });
  await context.close();
});

test("the hero is a still until the visitor interacts, then plays", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (res) => {
    if (res.request().resourceType() === "script") scripts.push(await res.text().catch(() => ""));
  });
  // The chart's axis code (only BarChart needs it here): the counter demo further down already
  // loads the Counter adapter at startup.
  const hasAdapter = () => scripts.some((s) => s.includes("includeZero"));
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  const revenue = hero.locator("[data-fk-value]").first();
  // The finished state, as server HTML; no adapter code.
  await expect(revenue).toHaveText("$128,400");
  await page.waitForLoadState("networkidle");
  await expect(hero).toHaveAttribute("data-hero", "still");
  expect(hasAdapter()).toBe(false);

  await page.mouse.move(10, 10);
  await expect(hero).toHaveAttribute("data-hero", "live");
  await expect.poll(hasAdapter).toBe(true);
  // Plays from the start and ends where the still was.
  await expect(revenue).not.toHaveText("$128,400");
  await expect(revenue).toHaveText("$128,400", { timeout: 10_000 });
});
