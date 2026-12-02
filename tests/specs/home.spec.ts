import { expect, test } from "@playwright/test";

test("home shows the counter on web and in the Remotion Player", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Animated components for your site and your videos",
  );
  await expect(page.getByRole("heading", { name: "One component. Web and video." })).toBeVisible();

  // Web adapter: counts up to the final value once in view (0.3 s delay + 2 s).
  const web = page.locator("figure").first().locator("[data-fk-value]");
  await web.scrollIntoViewIfNeeded();
  await expect(web).toHaveText("$128,400", { timeout: 10_000 });

  // Remotion Player renders the same component.
  const player = page.locator("figure").nth(1);
  await expect(player.locator("[data-fk-value]")).toBeVisible();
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
