import { expect, test } from "@playwright/test";
import { COMPONENTS } from "./catalog";

test("gallery lists every component", async ({ page }) => {
  await page.goto("/components");
  const hrefs = await page
    .locator('main a[href^="/components/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(hrefs.sort()).toEqual(COMPONENTS.map((c) => `/components/${c.slug}`).sort());
});

for (const { slug, tier } of COMPONENTS) {
  test(`component page: ${slug}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/components/${slug}`);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // The web demo opens on its finished state (server HTML); Play loads the live adapters.
    const web = page.getByTestId("web-demo");
    await expect(web.locator("[data-fk-theme]")).toBeVisible();
    await page.getByRole("button", { name: "Play the web demo" }).click();
    await expect(page.getByRole("button", { name: "Replay the web demo" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    await expect(web.locator("[data-fk-theme]")).toBeVisible();
    // The video side opens on a still of the last frame; Play loads the Remotion Player.
    const video = page.getByTestId("video-demo");
    await expect(video.locator("img")).toHaveJSProperty("complete", true);
    expect(await video.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(640);
    await page.getByRole("button", { name: "Play the video demo" }).click();
    await expect(video.locator("[data-fk-theme]")).toBeVisible();
    // Props table generated from the TypeScript types.
    await expect(page.locator("table").first().locator("tbody tr").first()).toBeVisible();

    if (tier === "free") {
      await expect(page.getByText(`/r/${slug}.json`)).toBeVisible();
      // The last match is the usage block (CodeTyper's own demo types such an import too).
      await expect(page.getByText(`from "@framekit/kit/remotion"`).last()).toBeVisible();
    } else {
      await expect(page.locator("main").getByRole("link", { name: "Get Pro" })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test("the web demo's component code loads only when it is played", async ({ page }) => {
  const scripts: string[] = [];
  page.on("response", async (res) => {
    if (res.request().resourceType() === "script") scripts.push(await res.text().catch(() => ""));
  });
  // Every web adapter's chunk carries the kit's animation hook, which checks this media query.
  const hasAdapter = () => scripts.some((s) => s.includes("(prefers-reduced-motion: reduce)"));
  await page.goto("/components/bar-chart");
  await page.waitForLoadState("networkidle");
  expect(hasAdapter()).toBe(false);
  await page.getByRole("button", { name: "Play the web demo" }).click();
  await expect.poll(hasAdapter).toBe(true);
});

test("demos open on their final state and play on request", async ({ page }) => {
  await page.goto("/components/counter");
  const value = page.getByTestId("web-demo").locator("[data-fk-value]");
  // Nothing moves on load: the web demo shows the end value, the video side a still of its last
  // frame. Changing the theme swaps the still for the Player, paused on that same frame.
  await expect(value).toHaveText("$128,400");
  const video = page.getByTestId("video-demo");
  await expect(video).toHaveAttribute("data-live", "false");
  await page.getByRole("button", { name: "light" }).click();
  await expect(video).toHaveAttribute("data-live", "true");
  await expect(video.locator("[data-fk-value]")).toHaveText("$128,400");
  await page.waitForTimeout(500);
  await expect(video.locator("[data-fk-value]")).toHaveText("$128,400");

  // Play animates the web demo from the start and it still ends on the final value.
  await page.getByRole("button", { name: "Play the web demo" }).click();
  await expect(value).not.toHaveText("$128,400");
  await expect(value).toHaveText("$128,400", { timeout: 10_000 });
  await expect(page.getByRole("button", { name: "Replay the web demo" })).toBeVisible();
});
