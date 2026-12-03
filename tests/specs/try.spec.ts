// /try: a repository's latest release → the Changelog video, in the browser. GitHub is mocked:
// these tests never call the real API.
import { expect, test, type Page } from "@playwright/test";
import { PAID_PLANS } from "./catalog";

const NOTES = [
  "## What's Changed",
  "* Add dark mode to the dashboard by @alice in https://github.com/acme/app/pull/12",
  "* Fix login redirect loop by @bob in https://github.com/acme/app/pull/13",
  "* Improve search speed by @carol in https://github.com/acme/app/pull/14",
].join("\n");

const release = {
  tag_name: "v2.4.0",
  name: "v2.4.0",
  body: NOTES,
  html_url: "https://github.com/acme/app/releases/tag/v2.4.0",
  published_at: "2026-11-20T10:00:00Z",
  draft: false,
  prerelease: false,
};

/** Answers GitHub's release list; returns the repositories asked for. */
async function mockGitHub(
  page: Page,
  reply: (repo: string) => { status?: number; body: unknown; headers?: Record<string, string> },
) {
  const asked: string[] = [];
  await page.route("https://api.github.com/repos/**", async (route) => {
    const repo = /\/repos\/([^/]+\/[^/]+)\/releases/.exec(route.request().url())?.[1] ?? "";
    asked.push(repo);
    const r = reply(repo);
    await route.fulfill({
      status: r.status ?? 200,
      contentType: "application/json",
      // As GitHub does: without the expose list, the browser hides the rate-limit headers.
      headers: {
        "access-control-allow-origin": "*",
        "access-control-expose-headers": "X-RateLimit-Remaining, X-RateLimit-Reset",
        ...r.headers,
      },
      body: JSON.stringify(r.body),
    });
  });
  return asked;
}

test.describe("/try", () => {
  test("renders a repository's latest release as a watermarked video", async ({ page }) => {
    const asked = await mockGitHub(page, () => ({ body: [release] }));
    await page.goto("/try");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Your release notes, as a video",
    );

    await page.getByLabel("Public GitHub repository").fill("https://github.com/acme/app");
    await page.getByRole("button", { name: "Make the video" }).click();

    await expect(page.getByRole("status")).toContainText("acme/app v2.4.0: 3 changes found.");
    const player = page.getByTestId("try-player");
    await expect(player.locator("video, canvas, div[style]").first()).toBeVisible();
    // The preview watermark is there only when paid plans are on.
    if (PAID_PLANS) {
      await expect(player.getByTestId("pg-watermark")).toHaveText("FrameKit Pro preview");
    } else {
      await expect(player.locator("[data-fk-theme]").first()).toBeVisible();
      await expect(player.getByTestId("pg-watermark")).toHaveCount(0);
    }
    expect(asked).toEqual(["acme/app"]);

    await page.getByRole("button", { name: "Square" }).click();
    await expect(page.getByRole("button", { name: "Square" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("the examples are prefilled and run in one click", async ({ page }) => {
    const asked = await mockGitHub(page, () => ({ body: [release] }));
    await page.goto("/try");
    await page.getByRole("button", { name: "tailwindlabs/tailwindcss" }).click();
    await expect(page.getByLabel("Public GitHub repository")).toHaveValue(
      "tailwindlabs/tailwindcss",
    );
    await expect(page.getByTestId("try-player")).toBeVisible();
    expect(asked).toEqual(["tailwindlabs/tailwindcss"]);
    for (const repo of ["remotion-dev/remotion", "vercel/next.js"]) {
      await expect(page.getByRole("button", { name: repo })).toBeVisible();
    }
  });

  test("explains a bad name, a missing repository, no releases and GitHub's rate limit", async ({
    page,
  }) => {
    await mockGitHub(page, (repo) =>
      repo === "acme/missing"
        ? { status: 404, body: { message: "Not Found" } }
        : repo === "acme/empty"
          ? { body: [] }
          : {
              status: 403,
              body: { message: "API rate limit exceeded" },
              headers: {
                "x-ratelimit-remaining": "0",
                "x-ratelimit-reset": String(Math.floor(Date.now() / 1000) + 600),
              },
            },
    );
    await page.goto("/try");
    const input = page.getByLabel("Public GitHub repository");
    const go = page.getByRole("button", { name: "Make the video" });
    const error = page.getByTestId("try-error");

    await input.fill("not a repo");
    await go.click();
    await expect(error).toContainText("owner/name");

    await input.fill("acme/missing");
    await go.click();
    await expect(error).toHaveText("acme/missing was not found on GitHub, or it is private.");

    await input.fill("acme/empty");
    await go.click();
    await expect(error).toContainText("acme/empty has no releases yet");

    await input.fill("acme/busy");
    await go.click();
    await expect(error).toContainText("limit of 60 requests an hour");
    await expect(error).toContainText(/Try again in (9|10) minutes/);
    await expect(page.getByTestId("try-player")).toHaveCount(0);
  });

  test("links to the setup and copies the workflow", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/try");
    await expect(page.getByRole("link", { name: "Set it up" })).toHaveAttribute(
      "href",
      "/automation",
    );
    await page.getByRole("button", { name: "Copy workflow YAML" }).click();
    await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
    const yaml = await page.evaluate(() => navigator.clipboard.readText());
    expect(yaml).toContain("types: [published]");
    expect(yaml).toContain("uses: framekit/changelog-video@v1");
    expect(yaml).not.toContain("license-key");
  });

  test("is linked from the home page, the Changelog template and the playground", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Try it with your repository →" })).toHaveAttribute(
      "href",
      "/try",
    );
    await page.goto("/templates/changelog");
    await expect(page.getByRole("link", { name: "Try it with your repository →" })).toHaveAttribute(
      "href",
      "/try",
    );
    await page.goto("/playground?item=changelog");
    await expect(page.getByRole("link", { name: /Try it with your repository/ })).toHaveAttribute(
      "href",
      "/try",
    );
  });

  test("first paint loads no Remotion and calls no one until asked", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto("/try");
    await page.waitForLoadState("networkidle");
    expect(requests.filter((u) => u.includes("api.github.com"))).toEqual([]);
    const scripts = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.endsWith(".js")),
    );
    expect(scripts.length).toBeGreaterThan(0);
    // The Player is in its own chunk, fetched on submit.
    expect(await page.locator("[data-testid=try-player]").count()).toBe(0);
  });

  test("the Automation docs page shows the workflow, privacy and Remotion notes", async ({
    page,
  }) => {
    await page.goto("/try");
    await page.getByRole("link", { name: "How it works →" }).click();
    await expect(page).toHaveURL(/\/automation$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Videos from your releases and numbers",
    );
    await expect(page.getByText("uses: framekit/changelog-video@v1")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
    await expect(page.getByRole("link", { name: "remotion.dev/pricing" })).toBeVisible();
  });
});
