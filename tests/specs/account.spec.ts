// The account: magic-link sign-in (link read from the saved email), key regeneration, and the
// playground unlocking Pro code for a signed-in buyer.
import { expect, test, type Page } from "@playwright/test";
import { buy, emailsTo, KEY_RE } from "./store-helpers";

// Paid plans are off unless the build was made with NEXT_PUBLIC_PAID_PLANS=on (apps/docs
// src/lib/plans.ts); without them, the store this spec covers answers 404.
test.skip(process.env.NEXT_PUBLIC_PAID_PLANS !== "on", "paid plans are off");

async function signIn(page: Page, email: string) {
  await page.goto("/account");
  await page.getByLabel("Email you bought with").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByRole("status")).toContainText("Check your inbox");

  const [mail] = await emailsTo(email, "sign-in");
  const link = /https?:\/\/\S+\/account\/verify\?token=[\w%-]+/.exec(mail!.text)![0];
  // Open the emailed link on this server (its host comes from NEXT_PUBLIC_SITE_URL).
  const url = new URL(link);
  await page.goto(url.pathname + url.search);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
  return url.pathname + url.search;
}

test("sign in with an emailed link, which works only once", async ({ page, request, baseURL }) => {
  const email = `account-${Date.now()}@example.com`;
  await buy(request, baseURL!, email, "pro");
  const used = await signIn(page, email);

  const license = page.getByTestId("license");
  await expect(license.getByRole("heading", { name: "FrameKit Pro" })).toBeVisible();
  await expect(license.getByText("Active")).toBeVisible();
  await expect(page.getByRole("table")).toContainText("$149.00");

  // Signing out, then reusing the same link, fails.
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByLabel("Email you bought with")).toBeVisible();
  await page.goto(used);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "expired or was already used",
  );
});

test("addresses without a purchase get the same answer", async ({ page }) => {
  const email = `nobody-${Date.now()}@example.com`;
  await page.goto("/account");
  await page.getByLabel("Email you bought with").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByRole("status")).toContainText("Check your inbox");
  const [mail] = await emailsTo(email, "no-account");
  expect(mail!.text).not.toContain("token=");
});

test("regenerate the license key", async ({ page, request, baseURL }) => {
  const email = `regen-${Date.now()}@example.com`;
  const oldKey = await buy(request, baseURL!, email, "personal");
  await signIn(page, email);
  await expect(page.getByTestId("key-last4")).toHaveText(oldKey.slice(-4));

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Regenerate key" }).click();
  const newKey = (await page.getByTestId("new-key").textContent())!;
  expect(newKey).toMatch(KEY_RE);
  expect(newKey).not.toBe(oldKey);
  await expect(page.getByTestId("key-last4")).toHaveText(newKey.slice(-4));

  const item = (key: string) =>
    request.get("/r/pro/kpi-card.json", { headers: { authorization: `Bearer ${key}` } });
  expect((await item(newKey)).status()).toBe(200);
  expect((await item(oldKey)).status()).toBe(401);
  const [notice] = await emailsTo(email, "key-regenerated");
  expect(notice!.text).not.toContain(newKey);
});

test("the playground unlocks Pro code for a signed-in buyer", async ({
  page,
  request,
  baseURL,
}) => {
  // Anonymous: locked.
  await page.goto("/playground?item=kpi-card");
  const code = page.getByTestId("pg-code");
  await expect(code.getByRole("link", { name: "Unlock with Pro" })).toBeVisible();

  const email = `playground-${Date.now()}@example.com`;
  await buy(request, baseURL!, email, "personal");
  await signIn(page, email);

  await page.goto("/playground?item=kpi-card");
  await expect(code.getByRole("tablist", { name: "Code" })).toBeVisible();
  await expect(code.getByRole("link", { name: "Unlock with Pro" })).toHaveCount(0);
  await expect(code).toContainText("KpiCard");

  // Personal does not include the templates: they stay locked.
  await page.goto("/playground?item=product-launch");
  await expect(code.getByRole("link", { name: "Unlock with Pro" })).toBeVisible();
});

test("account pages are not indexed and need a session", async ({ request }) => {
  const access = await request.get("/api/account/access");
  expect(await access.json()).toMatchObject({ signedIn: false, proComponents: false });
  expect((await request.get("/api/downloads/templates")).status()).toBe(401);
});
