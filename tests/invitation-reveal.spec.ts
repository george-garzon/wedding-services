import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Generated artwork may return 403; the local envelope must still work.
  await page.route("https://cdn.greenvelope.com/viewer/**", (route) =>
    route.fulfill({ status: 403, body: "Artwork unavailable" }),
  );
});

/** Mirrors the pinned scroll range in InvitationReveal: progress 0 is the
 * moment the envelope pins, 1 is the end of the pin. */
async function scrollReveal(page: Page, progress: number) {
  await page.evaluate((progress) => {
    const stage = document.querySelector<HTMLElement>(
      "[data-invitation-stage]",
    )!;
    const envelope = stage.querySelector<HTMLElement>("[data-envelope]")!;
    const anchor = stage.parentElement?.classList.contains("pin-spacer")
      ? stage.parentElement
      : stage;
    const offset = Math.max(
      0,
      innerHeight / 2 - envelope.offsetTop - envelope.offsetHeight / 2,
    );
    const start = anchor.getBoundingClientRect().top + scrollY - offset;
    const distance = innerHeight * (innerWidth < 768 ? 1.6 : 2);
    window.scrollTo({ top: start + distance * progress, behavior: "instant" });
  }, progress);
}

test("scroll extracts the form beside the envelope and reverses without losing entries", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const stage = page.locator("[data-invitation-stage]");
  const card = page.locator("#inquiry-card");
  const pocket = page.locator("[data-envelope-pocket]");
  await expect(stage).toHaveAttribute("data-reveal", "ready");
  await expect(card).toHaveAttribute("inert", "");
  await expect
    .poll(() =>
      page
        .locator(
          '[data-envelope-flap] img[src$="/images/envelope/inside-flap.png"]',
        )
        .evaluate((image) => (image as HTMLImageElement).naturalHeight),
    )
    .toBe(549);
  await expect
    .poll(() =>
      pocket
        .locator(":scope > img")
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBe(840);
  await expect(page.locator("[data-page-loader]")).toHaveCount(0);
  await scrollReveal(page, 0.55);
  await expect
    .poll(() =>
      page
        .locator("[data-envelope-flap]")
        .evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe("none");
  await scrollReveal(page, 1.03);
  await expect(stage).toHaveAttribute("data-reveal", "open");
  await expect(card).not.toHaveAttribute("inert");
  await expect(pocket).toBeVisible();
  const envelopeBox = (await pocket.boundingBox())!;
  const cardBox = (await card.boundingBox())!;
  expect(cardBox.x).toBeGreaterThan(envelopeBox.x + envelopeBox.width * 0.25);
  expect(cardBox.x).toBeLessThan(envelopeBox.x + envelopeBox.width);
  await page.screenshot({
    path: `/tmp/invitation-beside-${info.project.name}.png`,
  });
  await page.getByLabel("Your name").fill("Alex Morgan");
  await page.getByLabel("Email address").fill("alex@example.com");
  await page.getByRole("button", { name: "Send your inquiry" }).click();
  await expect(stage.getByRole("status")).toContainText(
    "Your details have not been sent",
  );
  await scrollReveal(page, -0.05);
  await expect(stage).toHaveAttribute("data-reveal", "ready");
  await expect(card).toHaveAttribute("inert", "");
  await expect(card).toBeHidden();
  await expect(page.locator("[data-envelope-turn]")).toBeVisible();
  await page.screenshot({
    path: `/tmp/invitation-returned-${info.project.name}.png`,
  });
  await scrollReveal(page, 1.03);
  await expect(stage).toHaveAttribute("data-reveal", "open");
  await expect(page.getByLabel("Your name")).toHaveValue("Alex Morgan");
  await expect(page.getByLabel("Email address")).toHaveValue(
    "alex@example.com",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("keyboard skip opens and focuses the form while allowing scroll reversal", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.locator("[data-invitation-stage]");
  await expect(stage).toHaveAttribute("data-reveal", "ready");
  const skip = page.getByRole("button", { name: "Skip animation & open form" });
  await skip.focus();
  await page.keyboard.press("Enter");
  await expect(stage).toHaveAttribute("data-reveal", "open");
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(skip).toBeHidden();
  await scrollReveal(page, -0.05);
  await expect(page.locator("#inquiry-card")).toBeHidden();
  await expect(skip).toBeVisible();
});

test("resize retains the side by side arrangement and reversible progress", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-invitation-stage]")).toHaveAttribute(
    "data-reveal",
    "ready",
  );
  await scrollReveal(page, 1.03);
  await expect(page.locator("[data-invitation-stage]")).toHaveAttribute(
    "data-reveal",
    "open",
  );
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(400);
  await scrollReveal(page, 1.03);
  await expect(page.locator("[data-invitation-stage]")).toHaveAttribute(
    "data-reveal",
    "open",
  );
  const envelope = (await page
    .locator("[data-envelope-pocket]")
    .boundingBox())!;
  const card = (await page.locator("#inquiry-card").boundingBox())!;
  expect(card.x).toBeGreaterThan(envelope.x + envelope.width * 0.25);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await scrollReveal(page, -0.05);
  await expect(page.locator("#inquiry-card")).toBeHidden();
});

test("reduced motion and changing motion preferences leave the form accessible", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#inquiry-card")).toHaveAttribute("inert", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#inquiry-card")).not.toHaveAttribute("inert");
  await page.getByLabel("Your name").fill("Jamie");
  await expect(page.locator("[data-envelope]")).toBeHidden();
  await page.reload();
  await expect(page.locator("#inquiry-card")).not.toHaveAttribute("inert");
  await expect(page.locator("[data-envelope]")).toBeHidden();
  await page.getByLabel("Your name").fill("Jamie");
});
