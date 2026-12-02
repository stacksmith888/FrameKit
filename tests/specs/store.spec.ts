// The purchase flow in test mode: pricing → (mock) checkout → webhook → license email.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const EMAILS = join(process.env.FRAMEKIT_TEST_DIR!, "emails");

type SavedEmail = { to: string; subject: string; text: string; tag: string };

/** Emails the server saved for `to` (newest last), waiting briefly for the first. */
async function emailsTo(to: string, tag: string): Promise<SavedEmail[]> {
  let found: SavedEmail[] = [];
  await expect(async () => {
    const files = (await readdir(EMAILS).catch(() => [] as string[])).sort();
    const all = await Promise.all(
      files.map(async (f) => JSON.parse(await readFile(join(EMAILS, f), "utf8")) as SavedEmail),
    );
    found = all.filter((e) => e.to === to && e.tag === tag);
    expect(found.length).toBeGreaterThan(0);
  }).toPass({ timeout: 10_000 });
  return found;
}

test("buying Pro: checkout redirect, thank-you page and license email", async ({ page }) => {
  const email = `buyer-${Date.now()}@example.com`;
  await page.goto("/pricing");
  await page.locator('[data-checkout="pro"]').click();

  // The server created a checkout and redirected to the (mock) provider's page.
  await expect(page).toHaveURL(/\/dev\/mock-checkout\?checkout=mock_checkout_[\w-]+&tier=pro$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("FrameKit Pro: $149");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Pay $149" }).click();

  await expect(page).toHaveURL(/\/thank-you\?session=mock_checkout_[\w-]+$/);
  await expect(page.getByRole("heading", { level: 1, name: "Thank you!" })).toBeVisible();
  await expect(page.getByText("Check your email")).toBeVisible();
  await expect(page.getByRole("link", { name: "FrameKit license" })).toHaveAttribute(
    "href",
    "/license",
  );

  const [welcome] = await emailsTo(email, "welcome");
  expect(welcome!.subject).toBe("Your FrameKit Pro license key");
  expect(welcome!.text).toContain("npx shadcn@latest add @framekit-pro/kpi-card");
  const key = /fk_live_[0-9A-Za-z]{42}/.exec(welcome!.text)![0];

  // The key unlocks the Pro registry and the templates download...
  const auth = { authorization: `Bearer ${key}` };
  const item = await page.request.get("/r/pro/kpi-card.json", { headers: auth });
  expect(item.status()).toBe(200);
  expect((await item.json()).name).toBe("kpi-card");
  const zip = await page.request.get("/api/downloads/templates", { headers: auth });
  expect(zip.status()).toBe(200);
  expect((await zip.body()).subarray(0, 2).toString()).toBe("PK");

  // ...until the order is refunded: one webhook revokes it.
  const refund = await page.request.post("/api/dev/mock-refund", { data: { email } });
  expect(refund.status()).toBe(200);
  expect((await page.request.get("/r/pro/kpi-card.json", { headers: auth })).status()).toBe(403);
  const [notice] = await emailsTo(email, "revoked");
  expect(notice!.subject).toBe("Your FrameKit license was deactivated");
});

test("a failed checkout returns to pricing with a message", async ({ page }) => {
  await page.goto("/pricing?checkout=error#plans");
  await expect(page.locator("#plans").getByRole("alert")).toContainText("couldn't start checkout");
});

test("cross-site checkout posts are refused", async ({ request }) => {
  const res = await request.post("/api/checkout", {
    form: { tier: "pro" },
    headers: { origin: "https://evil.example" },
  });
  expect(res.status()).toBe(403);
});

test("unsigned webhooks are refused", async ({ request }) => {
  const res = await request.post("/api/webhooks/payments", {
    data: { type: "order.paid", data: {} },
  });
  expect(res.status()).toBe(403);
});
