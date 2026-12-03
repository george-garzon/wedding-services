import { expect, test } from "@playwright/test";

test("garden playback, responsive scrolling, and cloud movement", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  const stage = page.locator("[data-garden-stage]");
  await expect(page.locator("#garden-heading")).toBeVisible();
  await page.waitForTimeout(1600);
  await page.evaluate(() => {
    const stage = document.querySelector("[data-garden-stage]")!;
    window.scrollTo({
      top: stage.getBoundingClientRect().top + scrollY,
      behavior: "instant",
    });
  });
  const video = page.locator("#in-bloom video").first();
  await expect(video).toBeAttached();
  await expect
    .poll(() => video.evaluate((v) => (v as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0);
  // Alpha video must replace the still, otherwise the original flowers show
  // through the moving petals and make the animation look stationary.
  await expect(video.locator("..").locator("img")).toBeHidden();
  await expect
    .poll(() =>
      video.evaluate(async (element) => {
        const video = element as HTMLVideoElement;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 96;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(video, 0, 0, 96, 96);
        const before = ctx.getImageData(0, 0, 96, 96).data;
        await new Promise<void>((resolve) =>
          video.requestVideoFrameCallback(() => resolve()),
        );
        ctx.drawImage(video, 0, 0, 96, 96);
        const after = ctx.getImageData(0, 0, 96, 96).data;
        return before.some((value, index) => value !== after[index]);
      }),
    )
    .toBe(true);
  await page.screenshot({ path: `/tmp/garden-${info.project.name}.png` });
  if (info.project.name === "desktop") {
    const track = page.locator("[data-garden-track]");
    await page.evaluate(() =>
      window.scrollBy({ top: innerWidth, behavior: "instant" }),
    );
    await expect
      .poll(() =>
        track.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41),
      )
      .toBeLessThan(-500);
  } else {
    expect(
      await stage.evaluate((e) => e.getBoundingClientRect().height),
    ).toBeGreaterThan(2000);
  }
  await page.locator("#somewhere-beautiful").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-cloud-scene]")).toHaveAttribute(
    "data-clouds-running",
    "true",
  );
  const cloud = page.locator('[class*="cloudTrack"]').first();
  const before = await cloud.evaluate((e) => getComputedStyle(e).transform);
  await expect
    .poll(() => cloud.evaluate((e) => getComputedStyle(e).transform))
    .not.toBe(before);
  await page.screenshot({ path: `/tmp/clouds-${info.project.name}.png` });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("atmosphere pause and reduced motion provide a static layout", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause atmosphere" }).click();
  await expect(
    page.getByRole("button", { name: "Resume atmosphere" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#in-bloom video")).toHaveCount(0);
  expect(
    await page
      .locator("[data-garden-track]")
      .evaluate((e) => getComputedStyle(e).display),
  ).toBe("block");
  await page.getByRole("button", { name: "Resume atmosphere" }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(
    page.getByRole("button", { name: "Reduced motion enabled" }),
  ).toBeDisabled();
  await expect(page.locator("#in-bloom video")).toHaveCount(0);
  await page.locator("#somewhere-beautiful").scrollIntoViewIfNeeded();
  await expect(page.locator("[data-cloud-scene]")).toHaveAttribute(
    "data-clouds-running",
    "false",
  );
});
