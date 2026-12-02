import { expect, test } from "@playwright/test";
import { COMPONENTS } from "./catalog";

// Each component's demo drawn with the raw Views (no web or Remotion adapter) at fixed progress.
const PROGRESS = [0, 0.5, 1] as const;

for (const { slug } of COMPONENTS) {
  for (const progress of PROGRESS) {
    test(`${slug} @ ${progress}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 });
      await page.goto(`/test/views/${slug}?progress=${progress}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByTestId("view")).toHaveScreenshot(`${slug}-${progress}.png`);
    });
  }
}
