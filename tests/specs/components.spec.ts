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
    // Live web demo and Remotion Player both render the component.
    await expect(page.getByTestId("web-demo").locator("[data-fk-theme]")).toBeVisible();
    await expect(page.getByTestId("video-demo").locator("[data-fk-theme]")).toBeVisible();
    // Props table generated from the TypeScript types.
    await expect(page.locator("table").first().locator("tbody tr").first()).toBeVisible();

    if (tier === "free") {
      await expect(page.getByText(`/r/${slug}.json`)).toBeVisible();
      await expect(page.getByText(`from "@framekit/kit/remotion"`)).toBeVisible();
    } else {
      await expect(page.locator("main").getByRole("link", { name: "Get Pro" })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test("web demo runs to its final state", async ({ page }) => {
  await page.goto("/components/counter");
  await expect(page.getByTestId("web-demo").locator("[data-fk-value]")).toHaveText("$128,400", {
    timeout: 10_000,
  });
});
