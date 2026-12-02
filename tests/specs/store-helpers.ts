// Helpers for the store specs: the server runs in test mode (playwright.config.ts) and saves
// every email it sends as a JSON file.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, type APIRequestContext } from "@playwright/test";

const EMAILS = join(process.env.FRAMEKIT_TEST_DIR!, "emails");

export type SavedEmail = { to: string; subject: string; text: string; tag: string };

/** Emails the server saved for `to` with `tag` (oldest first), waiting for at least `count`. */
export async function emailsTo(to: string, tag: string, count = 1): Promise<SavedEmail[]> {
  let found: SavedEmail[] = [];
  await expect(async () => {
    const files = (await readdir(EMAILS).catch(() => [] as string[])).sort();
    const all = await Promise.all(
      files.map(async (f) => JSON.parse(await readFile(join(EMAILS, f), "utf8")) as SavedEmail),
    );
    found = all.filter((e) => e.to === to && e.tag === tag);
    expect(found.length).toBeGreaterThanOrEqual(count);
  }).toPass({ timeout: 10_000 });
  return found;
}

export const KEY_RE = /fk_live_[0-9A-Za-z]{42}/;

/** Buys `tier` through the mock checkout without the UI; returns the emailed key. */
export async function buy(
  request: APIRequestContext,
  baseURL: string,
  email: string,
  tier: "personal" | "pro" | "team",
): Promise<string> {
  const res = await request.post("/api/dev/mock-pay", {
    form: { tier, checkout: `mock_checkout_${Date.now()}`, email },
    headers: { origin: baseURL },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(303);
  const [welcome] = await emailsTo(email, "welcome");
  return KEY_RE.exec(welcome!.text)![0];
}
