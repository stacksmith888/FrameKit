import { expect, test, type Page } from "@playwright/test";
import { PAID_PLANS } from "./catalog";

const items = (page: Page) => page.getByRole("navigation", { name: "Playground items" });
const code = (page: Page) => page.getByTestId("pg-code");

/** Opens the playground on a free item, then selects AnimatedCounter from the catalog. */
async function openCounter(page: Page) {
  await page.goto("/playground?item=bar-chart");
  await expect(page.getByRole("heading", { level: 1, name: "BarChart" })).toBeVisible();
  await items(page)
    .getByRole("button", { name: /AnimatedCounter/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "AnimatedCounter" })).toBeVisible();
}

test.describe("playground", () => {
  test("the Pack 2 filter shows only the new items", async ({ page }) => {
    await page.goto("/playground?item=counter");
    const nav = page.getByRole("navigation", { name: "Playground items" });
    await expect(nav.getByRole("button", { name: /^AnimatedCounter/ })).toBeVisible();
    await nav.getByRole("button", { name: "Pack 2" }).click();
    await expect(nav.getByRole("button", { name: "Pack 2" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(nav.getByRole("button", { name: /^AnimatedCounter/ })).toHaveCount(0);
    await expect(nav.getByRole("button", { name: /^CameraZoom/ })).toBeVisible();
    await expect(nav.getByRole("button", { name: /^Launch day kit/ })).toBeVisible();
  });

  test("editing a free component updates the preview, the code and the URL", async ({ page }) => {
    await openCounter(page);
    await page.getByRole("spinbutton", { name: "To" }).fill("4321");

    await expect(page.getByTestId("pg-web")).toContainText("$4,321", { timeout: 10_000 });
    await expect(code(page).getByRole("tabpanel")).toContainText("to={4321}");
    await expect(page).toHaveURL(/[?&]item=counter&s=/);

    await code(page).getByRole("tab", { name: "Props JSON" }).click();
    await expect(code(page).getByRole("tabpanel")).toContainText('"to": 4321');
  });

  test("invalid values show an error and keep the last valid preview", async ({ page }) => {
    await openCounter(page);
    const to = page.getByRole("spinbutton", { name: "To" });
    await to.fill("4321");
    await expect(code(page).getByRole("tabpanel")).toContainText("to={4321}");
    await to.fill("");
    await expect(page.getByText(/invalid value.*preview paused/)).toBeVisible();
    await expect(code(page).getByRole("tabpanel")).toContainText("to={4321}");
  });

  test("a share link restores props, theme and view", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openCounter(page);
    await page.getByRole("spinbutton", { name: "To" }).fill("777");
    await page.getByLabel("Theme").selectOption("sunset");
    await page.getByRole("button", { name: "Web", exact: true }).click();
    await expect(page).toHaveURL(/[?&]s=/);
    // Edits reach the link once committed (after the 150 ms debounce), as they reach the code.
    await expect(code(page).getByRole("tabpanel")).toContainText("to={777}");

    await page.getByRole("button", { name: "Share" }).click();
    await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toBe(page.url());

    const restored = await context.newPage();
    await restored.goto(link);
    await expect(
      restored.getByRole("heading", { level: 1, name: "AnimatedCounter" }),
    ).toBeVisible();
    await expect(restored.getByRole("spinbutton", { name: "To" })).toHaveValue("777");
    await expect(restored.getByLabel("Theme")).toHaveValue("sunset");
    await expect(restored.getByRole("button", { name: "Web", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(restored.getByTestId("pg-video")).toHaveCount(0);
    await expect(code(restored).getByRole("tabpanel")).toContainText('theme="sunset"');
  });

  test("without paid plans every item's code is shown, unwatermarked", async ({ page }) => {
    test.skip(PAID_PLANS, "paid plans are on");
    await page.goto("/playground?item=line-chart");
    await expect(page.getByRole("heading", { level: 1, name: "LineChart" })).toBeVisible();
    await expect(code(page).getByRole("tab").first()).toBeVisible();
    await expect(code(page).getByRole("tabpanel")).toContainText("import { LineChart }");
    await expect(page.getByTestId("pg-watermark")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Unlock with Pro" })).toHaveCount(0);
  });

  test("Pro items preview and edit freely, but their code is locked", async ({ page }) => {
    test.skip(!PAID_PLANS, "paid plans are off");
    await page.goto("/playground?item=line-chart");
    await expect(page.getByRole("heading", { level: 1, name: "LineChart" })).toBeVisible();

    const panel = code(page);
    await expect(panel.getByRole("tab")).toHaveCount(0);
    await expect(panel.getByRole("link", { name: "Unlock with Pro" })).toHaveAttribute(
      "href",
      "/pricing",
    );
    // The real snippet never reaches the page.
    expect(await page.content()).not.toContain("import { LineChart }");

    // Watermark on the video preview only.
    await expect(page.getByTestId("pg-video").getByTestId("pg-watermark")).toContainText(
      "FrameKit Pro preview",
    );
    await expect(page.getByTestId("pg-web").getByTestId("pg-watermark")).toHaveCount(0);

    // Editing still works.
    await page.getByRole("spinbutton", { name: "Duration (s)" }).fill("3");
    await expect(page.getByText("Edits update the preview live")).toBeVisible();
  });

  test("the first HTML holds the item, not streamed in after the first paint", async ({
    request,
  }) => {
    const html = await (await request.get("/playground?item=bar-chart")).text();
    // A streamed Suspense boundary: fallback first, content swapped in later (see page.tsx).
    expect(html).not.toContain('<template id="B:');
    expect(html).toContain('data-testid="pg-web"');
    expect(html).toContain("import { BarChart }");
  });

  test("picking items in quick succession ends on the last one", async ({ page }) => {
    await page.goto("/playground?item=bar-chart");
    await expect(page.getByRole("heading", { level: 1, name: "BarChart" })).toBeVisible();
    await items(page)
      .getByRole("button", { name: /Stats recap/ })
      .click();
    await items(page)
      .getByRole("button", { name: /LineChart/ })
      .click();
    await expect(page.getByRole("heading", { level: 1, name: "LineChart" })).toBeVisible();
    // The template's definition arriving later must not switch back to it.
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { level: 1, name: "LineChart" })).toBeVisible();
    await expect(page).toHaveURL(/[?&]item=line-chart/);
  });

  test("controls work from the first keystroke, before their code has loaded", async ({ page }) => {
    // Until the visitor interacts, the controls are the server's HTML (see Island.tsx). Typing
    // straight into one (no pointer first) must still reach the preview.
    await page.goto("/playground?item=counter");
    await page.getByRole("spinbutton", { name: "To" }).fill("4321");
    await expect(page.getByTestId("pg-web")).toContainText("$4,321", { timeout: 10_000 });
    await expect(page.getByRole("spinbutton", { name: "To" })).toHaveValue("4321");
  });

  test("free items have no watermark", async ({ page }) => {
    await page.goto("/playground?item=counter");
    await expect(page.getByTestId("pg-video")).toBeVisible();
    await expect(page.getByTestId("pg-watermark")).toHaveCount(0);
  });

  test("code tabs follow the WAI-ARIA keyboard pattern", async ({ page }) => {
    await page.goto("/playground?item=counter");
    const web = code(page).getByRole("tab", { name: "Web" });
    await web.focus();
    await page.keyboard.press("ArrowRight");
    await expect(code(page).getByRole("tab", { name: "Remotion" })).toBeFocused();
    await expect(code(page).getByRole("tab", { name: "Remotion" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("End");
    await expect(code(page).getByRole("tab", { name: "Render" })).toBeFocused();
    await expect(code(page).getByRole("tabpanel")).toContainText("npx remotion render");
  });

  test("the Remotion Player loads only when play is pressed", async ({ page }) => {
    await page.goto("/playground?item=counter");
    const video = page.getByTestId("pg-video");
    // Before: the video's last frame, drawn without Remotion.
    await expect(video).toContainText("$128,400");
    await page.waitForLoadState("networkidle");
    await page.mouse.move(5, 5); // the page goes live; the Player still waits
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => "remotion_isPlayer" in window)).toBe(false);

    await video.getByRole("button", { name: "Play the video" }).click();
    await expect.poll(() => page.evaluate(() => "remotion_isPlayer" in window)).toBe(true);
    await expect(video.getByRole("button", { name: "Play the video" })).toHaveCount(0);
  });

  test("the item's schema (and zod) and the catalog load only once the visitor interacts", async ({
    page,
  }) => {
    // The page hydrates from the server's plain data (see start.ts); the schema comes with the
    // controls, and the catalog (every item and its loaders, catalog.ts) with them.
    const scripts: string[] = [];
    page.on("response", async (res) => {
      if (res.request().resourceType() === "script") scripts.push(await res.text().catch(() => ""));
    });
    const hasZod = () => scripts.some((s) => s.includes("ZodError"));
    const hasCatalog = () => scripts.some((s) => s.includes("playground: no loader for"));
    await page.goto("/playground?item=bar-chart");
    await page.waitForLoadState("networkidle");
    expect(hasZod()).toBe(false);
    expect(hasCatalog()).toBe(false);

    await page.mouse.move(5, 5);
    await expect.poll(hasZod).toBe(true);
    expect(hasCatalog()).toBe(true);
    await page.getByRole("spinbutton", { name: "Duration (s)" }).fill("3");
    await expect(code(page).getByRole("tabpanel")).toContainText("durationMs={3000}");
  });

  test("templates show their docs still until edited", async ({ page }) => {
    await page.goto("/playground?item=changelog");
    const still = page.getByTestId("pg-web").getByRole("img");
    await expect(still).toHaveAttribute("src", "/posters/changelog-landscape.jpg");
    await page.getByLabel("Theme").selectOption("sunset");
    await expect(page.getByTestId("pg-web").locator('img[src^="/posters/"]')).toHaveCount(0);
  });

  test("video autoplay does not move keyboard focus", async ({ page }) => {
    await page.goto("/playground?item=counter");
    await page.getByTestId("pg-video").getByRole("button", { name: "Play the video" }).click();
    const search = page.getByRole("searchbox", { name: "Search components and templates" });
    await search.focus();
    // The Player starts, loops and restarts within this time.
    await page.waitForTimeout(3500);
    await expect(search).toBeFocused();
  });

  test("docs pages open their item in the playground", async ({ page }) => {
    await page.goto("/components/word-reveal");
    await page.getByRole("link", { name: /Open in playground/ }).click();
    await expect(page).toHaveURL(/\/playground\?item=word-reveal/);
    await expect(page.getByRole("heading", { level: 1, name: "WordReveal" })).toBeVisible();
  });
});

test("the whole code is readable on a short screen: the panel is never cut off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/playground?item=year-in-review");
  const panel = code(page);
  for (const tab of ["Web", "Remotion", "Props JSON", "Install", "Render"]) {
    const button = panel.getByRole("tab", { name: tab, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-selected", "true");
    // The code area sits whole inside the panel, and its last line can be scrolled to.
    await expect
      .poll(
        () =>
          panel.evaluate((el) => {
            const a = el.querySelector<HTMLElement>('[role="tabpanel"] > div')!;
            const inside =
              a.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom + 1;
            a.scrollTop = a.scrollHeight;
            return inside && Math.abs(a.scrollTop + a.clientHeight - a.scrollHeight) <= 1;
          }),
        { message: tab },
      )
      .toBe(true);
  }
});

test.describe("playground on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("preview comes first and props open in a bottom sheet", async ({ page }) => {
    await page.goto("/playground?item=counter");
    const props = page.getByRole("heading", { name: "Props", exact: true });
    const toggle = page.getByRole("button", { name: "Edit props" });

    await expect(page.getByTestId("pg-web")).toBeInViewport();
    await expect(props).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(props).toBeVisible();
    await expect(page.getByRole("button", { name: "Done" })).toBeFocused();
    await page.getByRole("spinbutton", { name: "To" }).fill("99");
    await expect(code(page).getByRole("tabpanel")).toContainText("to={99}");

    await page.keyboard.press("Escape");
    await expect(props).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});
