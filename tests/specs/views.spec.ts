import { expect, test } from "@playwright/test";

// Each View rendered directly (no web or Remotion adapter) at fixed progress values.
const VIEWS = ["counter"] as const;
const PROGRESS = [0, 0.5, 1] as const;

for (const view of VIEWS) {
  for (const progress of PROGRESS) {
    test(`${view} @ ${progress}`, async ({ page }) => {
      await page.goto(`/test/views/${view}?progress=${progress}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByTestId("view")).toHaveScreenshot(`${view}-${progress}.png`);
    });
  }
}
