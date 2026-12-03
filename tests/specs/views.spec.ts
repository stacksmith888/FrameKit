import { expect, test } from "@playwright/test";
import { COMPONENTS } from "./catalog";

// Each component's demo drawn with the raw Views (no web or Remotion adapter) at fixed progress,
// in the dark preset; Pack 2 components also in the light one.
const PROGRESS = [0, 0.5, 1] as const;

for (const { slug, pack } of COMPONENTS) {
  const themes = pack === "pack2" ? (["dark", "light"] as const) : (["dark"] as const);
  for (const theme of themes) {
    for (const progress of PROGRESS) {
      const name = theme === "dark" ? `${slug}-${progress}` : `${slug}-${theme}-${progress}`;
      test(`${slug} @ ${progress}${theme === "dark" ? "" : ` (${theme})`}`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 720 });
        await page.goto(`/test/views/${slug}?progress=${progress}&theme=${theme}`);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.getByTestId("view")).toHaveScreenshot(`${name}.png`);
      });
    }
  }
}
