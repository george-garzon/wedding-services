import { expect, test } from "@playwright/test";

test("our story links the rings as the chapters advance", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/our-story/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Two stories.",
  );
  const section = page.locator("section[aria-labelledby=story-rings-title]");
  await expect(section).toHaveAttribute("data-animated", "true");
  const ringA = page.locator("[data-ring-a]").first();
  const separation = () =>
    ringA.evaluate((g) =>
      Math.abs(
        Number(/translate\((-?[\d.]+)/.exec(g.getAttribute("transform")!)![1]),
      ),
    );
  expect(await separation()).toBeGreaterThan(150);
  await page.evaluate(() => {
    const el = document.querySelector(
      "section[aria-labelledby=story-rings-title]",
    )!;
    const top = (el.closest(".pin-spacer") ?? el).getBoundingClientRect().top;
    window.scrollTo({
      // 60% through the pin: rings linked, third chapter showing.
      top: top + scrollY + innerHeight * (innerWidth < 768 ? 3 : 3.5) * 0.6,
      behavior: "instant",
    });
  });
  await expect.poll(separation).toBeLessThan(80);
  await expect(page.getByText("Then everything")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Begin your story" }),
  ).toHaveAttribute("href", "/contact/");
  expect(errors).toEqual([]);
});

test("our story reads as a list with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/our-story/");
  for (const title of [
    "Two people,",
    "A favour",
    "Then everything",
    "For the moments",
  ])
    await expect(page.getByText(title)).toBeVisible();
});

test("contact opens the envelope on load without scrolling", async ({
  page,
}) => {
  await page.goto("/contact/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Let’s create something",
  );
  const stage = page.locator("[data-invitation-stage]");
  await expect(stage).toHaveAttribute("data-reveal", "open", {
    timeout: 10000,
  });
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.getByLabel("Your name").fill("Alex Morgan");
  await expect(page.getByLabel("Your name")).toHaveValue("Alex Morgan");
});

test("contact skip opens the form at once and focuses it", async ({ page }) => {
  await page.goto("/contact/");
  await page
    .getByRole("button", { name: "Skip animation & open form" })
    .click();
  await expect(page.locator("[data-invitation-stage]")).toHaveAttribute(
    "data-reveal",
    "open",
  );
  await expect(page.getByLabel("Your name")).toBeFocused();
});

test("transparent header picks light or dark ink from what is behind it", async ({
  page,
}) => {
  const logo = page.getByRole("link", { name: "Alyra home" });
  await page.goto("/");
  // Over the dark hero film.
  await expect(logo).toHaveAttribute("data-tone", "light");
  await page.goto("/our-story/");
  // Over the ivory story page.
  await expect(logo).toHaveAttribute("data-tone", "dark");
  expect(
    await page
      .locator(".agency-header")
      .evaluate((e) => getComputedStyle(e).backgroundColor),
  ).toBe("rgba(0, 0, 0, 0)");
});
