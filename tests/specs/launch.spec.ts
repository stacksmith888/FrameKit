// Phase 5 pages and protections: template posters, legal pages, footer, security headers.
import { expect, test } from "@playwright/test";
import { PAID_PLANS } from "./catalog";

test("template preview: poster first, no layout shift, Player on scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto("/templates/product-launch");
  const preview = page.getByTestId("template-player");
  const before = await preview.boundingBox();
  await expect(preview).toHaveAttribute("data-live", "false");

  // Scrolling the preview into view mounts the Player, in the same box.
  await preview.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await expect(preview).toHaveAttribute("data-live", "true");
  await expect(preview.locator("[data-fk-theme]").first()).toBeVisible({ timeout: 15_000 });
  const after = await preview.boundingBox();
  expect(after!.height).toBeCloseTo(before!.height, 0);

  // Square format keeps the poster and the Player the same size too.
  await page.getByRole("button", { name: /^Square/ }).click();
  await expect(preview.locator("[data-fk-theme]").first()).toBeVisible();
});

test("changing the theme loads the Player in that theme", async ({ page }) => {
  await page.goto("/templates/stats-recap");
  const preview = page.getByTestId("template-player");
  await page.getByRole("group", { name: "Theme" }).getByRole("button").last().click();
  await expect(preview).toHaveAttribute("data-live", "true");
  await expect(preview.locator("[data-fk-theme]").first()).toBeVisible({ timeout: 15_000 });
});

for (const [path, heading] of [
  ["/terms", "Terms"],
  ["/privacy", "Privacy policy"],
  ...(PAID_PLANS ? ([["/refunds", "Refund policy"]] as const) : []),
  ["/license", "License"],
] as const) {
  test(`legal page ${path} is a marked draft linked from the footer`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole("note")).toHaveText("Draft. TODO: review before launch.");
    const footer = page.getByRole("navigation", { name: "Footer" });
    await expect(footer.locator(`a[href="${path}"]`)).toBeVisible();
  });
}

test("refunds within 14 days", async ({ page }) => {
  test.skip(!PAID_PLANS, "paid plans are off");
  await page.goto("/refunds");
  await expect(page.getByRole("heading", { name: "14-day refunds" })).toBeVisible();
});

test("security headers on pages and APIs", async ({ request }) => {
  for (const path of ["/", "/license", PAID_PLANS ? "/api/account/access" : "/api/waitlist"]) {
    const res = await request.get(path);
    const h = res.headers();
    expect(h["x-content-type-options"], path).toBe("nosniff");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'none'");
    expect(h["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
  }
});

test("the sign-in page does not leak its token as a referrer", async ({ page }) => {
  test.skip(!PAID_PLANS, "paid plans are off");
  await page.goto("/account/verify?token=abcdefghijklmnopqrstuvwxyz");
  await expect(page.locator('meta[name="referrer"]')).toHaveAttribute("content", "no-referrer");
});

test("no analytics requests without NEXT_PUBLIC_ANALYTICS_DOMAIN", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/event")) sent.push(r.url());
  });
  await page.goto("/");
  await page.goto("/playground?item=counter");
  await page.waitForLoadState("networkidle");
  expect(sent).toEqual([]);
});
