import { expect, test } from "@playwright/test";

test("cinematic homepage loads local imagery without overflow or runtime errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Extraordinary moments.",
  );
  await expect
    .poll(() =>
      page
        .locator(".hero-poster")
        .evaluate((e) => (e as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("entrance film scrubs forward and back with scroll", async ({ page }) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page
        .locator(".grand-entrance")
        .evaluate((e) => e.getBoundingClientRect().height),
    )
    .toBeGreaterThan(1000);
  const film = page.locator(".hero-film");
  await expect(film).toHaveAttribute("data-frame", "0");
  await page.evaluate(() =>
    window.scrollTo({ top: innerHeight * 1.5, behavior: "instant" }),
  );
  await expect
    .poll(async () => Number(await film.getAttribute("data-frame")))
    .toBeGreaterThan(30);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(film).toHaveAttribute("data-frame", "0");
  await expect
    .poll(() =>
      page
        .locator(".hero-copy")
        .evaluate((e) => Number(getComputedStyle(e).opacity)),
    )
    .toBeGreaterThan(0.98);
});

test("navigation works and mobile overlay traps focus and closes with Escape", async ({
  page,
}, info) => {
  await page.goto("/");
  if (info.project.name === "mobile") {
    const menu = page.getByRole("button", { name: "Open menu" });
    await menu.focus();
    await menu.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page
      .getByRole("navigation", { name: "Expanded navigation" })
      .getByRole("link", { name: "Services" })
      .click();
    await expect(page).toHaveURL(/#services$/);
    await menu.focus();
    await menu.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(menu).toBeFocused();
  } else {
    await page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Our story" })
      .click();
    await expect(page).toHaveURL(/\/our-story\/$/);
  }
});

test("services advance horizontally on desktop and remain vertical on phones", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(page.locator(".pin-spacer > #planning-journey")).toHaveCount(1);
  if (info.project.name === "desktop")
    await expect(page.locator(".pin-spacer > #services")).toHaveCount(1);
  await page.evaluate(() =>
    window.scrollTo({
      top:
        document.getElementById("services")!.getBoundingClientRect().top +
        scrollY +
        innerWidth * 2,
      behavior: "instant",
    }),
  );
  if (info.project.name === "desktop") {
    await expect
      .poll(() =>
        page
          .locator(".service-rail")
          .evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m41),
      )
      .toBeLessThan(-500);
  } else {
    expect(
      await page
        .locator(".service-rail")
        .evaluate((e) => getComputedStyle(e).display),
    ).toBe("block");
  }
});

test("inquiry validates and clearly reports that delivery is unconfigured", async ({
  page,
}) => {
  await page.goto("/#inquiry");
  await page
    .getByRole("button", { name: "Skip animation & open form" })
    .click();
  await page.getByLabel("Your name").fill("Alex Morgan");
  await page.getByLabel("Email address").fill("alex@example.com");
  await page.getByRole("button", { name: "Send your inquiry" }).click();
  await expect(page.locator("#inquiry").getByRole("status")).toContainText(
    "Your details have not been sent",
  );
  await expect(page.getByLabel("Your name")).toHaveValue("Alex Morgan");
});

test("portfolio detail gallery supports keyboard navigation and closing", async ({
  page,
}) => {
  await page.goto("/portfolio/timeless-romance/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Timeless Romance",
  );
  await page
    .getByRole("button", { name: "View Timeless Romance image 1 full screen" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("2 / 4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("reduced motion keeps the full experience readable with native scrolling", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".entrance-reveal")).toBeHidden();
  await expect(page.locator(".hero-film")).not.toHaveAttribute(
    "data-frame",
    /.*/,
  );
  expect(
    await page
      .locator(".service-rail")
      .evaluate((e) => getComputedStyle(e).display),
  ).toBe("block");
  await page.locator("#inquiry").scrollIntoViewIfNeeded();
  await expect(page.getByLabel("Your name")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("restored agency hero and wedding journey follow the doors and scroll to the finale", async ({
  page,
}) => {
  await page.goto("/");
  const introduction = page.locator("#agency-introduction");
  const viewportWidth = page.viewportSize()!.width;
  const journeyPhotoWidth = await page
    .locator("#planning-journey article img")
    .first()
    .evaluate((image) => image.getBoundingClientRect().width);
  expect(journeyPhotoWidth).toBeGreaterThan(
    viewportWidth * (viewportWidth < 700 ? 0.45 : 0.2),
  );
  await expect(introduction.getByRole("heading")).toHaveText("ALYRA & YOU");
  expect(
    await page.evaluate(() => {
      const doors = document.querySelector(".grand-entrance")!;
      const intro = document.querySelector("#agency-introduction")!;
      const journey = document.querySelector("#planning-journey")!;
      return (
        Boolean(
          doors.compareDocumentPosition(intro) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        ) &&
        Boolean(
          intro.compareDocumentPosition(journey) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        )
      );
    }),
  ).toBe(true);
  await introduction.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      introduction
        .locator("img")
        .evaluateAll((images) =>
          images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
        ),
    )
    .toBe(true);
  await expect(
    page
      .locator("#planning-journey")
      .getByRole("heading", { name: /GARDEN FORMAL/ }),
  ).toHaveText("GARDEN FORMAL &Evening Elegance");
  await page.evaluate(() => {
    const journey = document.querySelector<HTMLElement>("#planning-journey")!;
    window.scrollTo({
      top: journey.getBoundingClientRect().top + scrollY + innerHeight * 3,
      behavior: "instant",
    });
  });
  await expect
    .poll(() =>
      page
        .locator("[data-journey-rail]")
        .evaluate(
          (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
        ),
    )
    .toBeLessThan(-2.8 * page.viewportSize()!.width);
  await expect(
    page.getByRole("heading", { name: "YOUR DAY", exact: true }),
  ).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("wedding journey photographs swing and panels rise reversibly", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".pin-spacer > #planning-journey")).toHaveCount(1);
  const secondPanel = page.locator("[data-journey-panel]").nth(1);
  const secondImage = secondPanel.locator("img");
  const angle = () =>
    secondImage.evaluate((image) => {
      const matrix = new DOMMatrix(getComputedStyle(image).transform);
      return (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
    });
  await expect.poll(angle).toBeGreaterThan(5);
  await page.evaluate(() => {
    const journey = document.getElementById("planning-journey")!;
    window.scrollTo({
      top: journey.getBoundingClientRect().top + scrollY + innerHeight * 1.2,
      behavior: "instant",
    });
  });
  await expect.poll(angle).toBeLessThan(-5);
  await expect
    .poll(() =>
      secondPanel.evaluate(
        (panel) => new DOMMatrix(getComputedStyle(panel).transform).m42,
      ),
    )
    .toBeLessThan(-20);
  await page.evaluate(() => {
    const spacer = document.getElementById("planning-journey")!.parentElement!;
    window.scrollTo({
      top: spacer.getBoundingClientRect().top + scrollY,
      behavior: "instant",
    });
  });
  await expect.poll(angle).toBeGreaterThan(5);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() =>
      secondImage.evaluate((image) => getComputedStyle(image).transform),
    )
    .toBe("none");
  await expect
    .poll(() =>
      secondPanel.evaluate((panel) => getComputedStyle(panel).transform),
    )
    .toBe("none");
});

test("chapter collection supports controls, keyboard navigation, and project links", async ({
  page,
}) => {
  await page.goto("/");
  const chapter = page.locator("#portfolio");
  await chapter.scrollIntoViewIfNeeded();
  await chapter
    .getByRole("button", { name: "Next wedding", exact: true })
    .click();
  await expect(
    chapter.getByRole("button", { name: "A Garden Affair", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const carousel = chapter.getByRole("region", { name: "Wedding inspiration" });
  await carousel.focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    chapter.getByRole("button", { name: "Modern Elegance", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await chapter
    .getByRole("link", { name: "Explore Modern Elegance", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Modern Elegance",
  );
});

test("celebration detail list changes its imagery and description by keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const chapter = page.locator("#celebration-design");
  await chapter.getByRole("tab", { name: "Flowers & foliage" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(
    chapter.getByRole("tab", { name: "The tablescape" }),
  ).toBeFocused();
  await expect(
    chapter.getByRole("tab", { name: "The tablescape" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(chapter.getByRole("tabpanel")).toContainText("Beautiful linen");
  await page.keyboard.press("End");
  await expect(chapter.getByRole("tabpanel")).toContainText("Sunlit vows");
});

test("weekend carousel wraps and all five chapters fit the screen with working inquiry links", async ({
  page,
}) => {
  await page.goto("/");
  for (const id of [
    "about",
    "portfolio",
    "celebration-design",
    "wedding-weekend",
    "your-invitation",
  ]) {
    const section = page.locator("#" + id);
    await expect(section.getByRole("heading", { level: 2 })).toHaveCount(1);
    expect(
      await section.evaluate(
        (element) => element.getBoundingClientRect().width <= innerWidth,
      ),
    ).toBe(true);
  }
  const chapter = page.locator("#wedding-weekend");
  await chapter
    .getByRole("button", { name: "Previous moment", exact: true })
    .click();
  await expect(chapter.getByRole("heading", { level: 3 })).toHaveText(
    "The next chapter",
  );
  await chapter
    .getByRole("button", { name: "Next moment", exact: true })
    .click();
  await expect(chapter.getByRole("heading", { level: 3 })).toHaveText(
    "The welcome",
  );
  await page
    .locator("#your-invitation")
    .getByRole("link", { name: "Start the conversation" })
    .click();
  await expect(page).toHaveURL(/#inquiry$/);
  await expect(page.locator("#inquiry h2")).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("dragging the collection changes the wedding without opening the project", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-page-loader]")).toHaveCount(0);
  const carousel = page.getByRole("region", { name: "Wedding inspiration" });
  await carousel.scrollIntoViewIfNeeded();
  const image = carousel.getByRole("link", {
    name: "Explore Timeless Romance",
    exact: true,
  });
  const box = await image.boundingBox();
  const x = box!.x + box!.width * 0.7;
  const y = box!.y + box!.height * 0.3;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 100, y, { steps: 8 });
  await page.mouse.up();
  await expect(
    page
      .locator("#portfolio")
      .getByRole("button", { name: "A Garden Affair", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL("/");
});

test("desktop menu previews categories, supports keyboard selection, and closes after navigation", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Desktop preview navigation");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.focus();
  await toggle.click();
  const dialog = page.getByRole("dialog", { name: "Explore Alyra" });
  await expect(dialog).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await dialog.getByRole("tab", { name: /Design & styling/ }).hover();
  await expect(dialog.getByRole("tabpanel")).toContainText(
    "From vision to reality",
  );
  await dialog.getByRole("tab", { name: /Design & styling/ }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(dialog.getByRole("tab", { name: /Coordination/ })).toBeFocused();
  await expect(dialog.getByRole("tabpanel")).toContainText(
    "The wedding weekend",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(toggle).toBeFocused();
  await toggle.focus();
  await toggle.click();
  await dialog.getByRole("tab", { name: /About Alyra/ }).hover();
  await dialog
    .getByRole("tabpanel")
    .getByRole("link", { name: /Our story. Your celebration/ })
    .click();
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/\/our-story\/$/);
});

test("desktop tracking cursor follows the pointer, expands on links, and works inside the modal", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Fine pointer enhancement");
  await page.goto("/");
  await expect(page.locator("[data-cursor-ready=true]")).toHaveCount(1);
  await page.mouse.move(520, 180);
  const cursor = page.locator('[data-visible="true"][aria-hidden="true"]');
  await expect(cursor).toHaveCount(1);
  await expect
    .poll(() =>
      cursor.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
      ),
    )
    .toBeGreaterThan(515);
  await page.getByRole("link", { name: "Alyra home" }).hover();
  await expect(cursor).toHaveAttribute("data-active", "true");
  await expect
    .poll(() =>
      cursor
        .locator("span")
        .evaluate((element) => parseFloat(getComputedStyle(element).width)),
    )
    .toBeGreaterThan(30);
  await page.getByRole("button", { name: "Open menu" }).focus();
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("tab", { name: /Planning/ }).hover();
  await expect(
    dialog.locator('[data-visible="true"][aria-hidden="true"]'),
  ).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Skip animation & open form" })
    .click();
  await page.getByLabel("Your name").hover();
  await expect(page.locator("body")).not.toHaveClass(/luxury-cursor-enabled/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(520, 180);
  await expect(page.locator("body")).not.toHaveClass(/luxury-cursor-enabled/);
});

test("touch navigation keeps its simple links and native cursor behavior", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Touch interaction");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).focus();
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("navigation", { name: "Expanded navigation" }),
  ).toBeVisible();
  await expect(dialog.getByRole("tablist")).not.toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).not.toHaveClass(/luxury-cursor-enabled/);
});

test("collection side lanes show directional circle cursors and navigate without covering the project link", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Directional fine-pointer cue");
  await page.goto("/");
  await expect(page.locator("[data-cursor-ready=true]")).toHaveCount(1);
  const collection = page.locator("#portfolio");
  const previous = collection.getByRole("button", {
    name: "View previous wedding",
    exact: true,
  });
  const next = collection.getByRole("button", {
    name: "View next wedding",
    exact: true,
  });
  await previous.hover();
  const cursor = page.locator("[data-cursor-ready=true]");
  await expect(cursor).toHaveAttribute("data-direction", "left");
  await expect
    .poll(() =>
      cursor
        .locator("span")
        .evaluate((element) => element.getBoundingClientRect().width),
    )
    .toBeGreaterThan(70);
  await previous.click();
  await expect(
    collection.getByRole("button", { name: "European Escape", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await next.hover();
  await expect(cursor).toHaveAttribute("data-direction", "right");
  await next.click();
  await expect(
    collection.getByRole("button", { name: "Timeless Romance", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const caption = collection.getByRole("link", {
    name: /EXPLORE THE INSPIRATION Timeless Romance/,
  });
  await caption.hover();
  await expect(cursor).toHaveAttribute("data-direction", "none");
  await caption.click({
    position: { x: (await caption.boundingBox())!.width - 20, y: 40 },
  });
  await expect(page).toHaveURL(/portfolio\/timeless-romance\/$/);
});

test("native cursor stays visible with a trailing tracker and imported icon paths", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "Fine pointer comparison");
  await page.goto("/");
  const cursor = page.locator("[data-cursor-ready=true]");
  await expect(cursor).toHaveCount(1);
  await page.mouse.move(520, 180);
  await expect(cursor).toHaveAttribute("data-tone", "light");
  await page.mouse.move(850, 220);
  await expect
    .poll(() =>
      cursor.evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).m41,
      ),
    )
    .toBeGreaterThan(849);
  expect(
    await page
      .locator("body")
      .evaluate((element) => getComputedStyle(element).cursor),
  ).not.toBe("none");
  expect(
    await page
      .getByRole("button", { name: "Open menu" })
      .evaluate((element) => getComputedStyle(element).cursor),
  ).toBe("pointer");
  expect(
    await cursor.evaluate((element) => getComputedStyle(element).mixBlendMode),
  ).toBe("normal");
  const collection = page.locator("#portfolio");
  await collection
    .getByRole("button", { name: "View previous wedding", exact: true })
    .hover();
  await expect(cursor).toHaveAttribute("data-direction", "left");
  expect(
    await collection
      .getByRole("button", { name: "View previous wedding", exact: true })
      .evaluate((element) => getComputedStyle(element).cursor),
  ).toBe("pointer");
  await expect(
    cursor.locator('svg[data-reference-icon="circled-arrow"]'),
  ).toHaveCount(1);
  await expect(cursor.locator("circle")).toHaveAttribute("r", "36.5");
  await collection
    .getByRole("link", { name: /EXPLORE THE INSPIRATION Timeless Romance/ })
    .hover();
  await expect(cursor).toHaveAttribute("data-direction", "none");
  await expect(cursor).toHaveAttribute("data-tone", "dark");
  await page.getByRole("button", { name: "Open menu" }).focus();
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog
      .getByRole("button", { name: "Close menu" })
      .locator('[data-reference-icon="close"]'),
  ).toHaveCount(1);
  await dialog.getByRole("tab", { name: /Planning/ }).hover();
  await expect(dialog.locator("[data-cursor-ready=true]")).toHaveAttribute(
    "data-tone",
    "light",
  );
});

test("first-load screen waits for the opening image and then reveals the page", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/media/hero/*/000.avif", async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const loader = page.locator("[data-page-loader]");
  await expect(loader).toBeVisible();
  await expect(loader).toContainText("A lifetime of memories.");
  release();
  await expect(loader).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("loader cannot block keyboard access or reappear after dismissal", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/media/hero/*/000.avif", async (route) => {
    await pending;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("[data-page-loader]")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-page-loader]")).toHaveCount(0);
  release();
  await expect
    .poll(() =>
      page
        .locator(".hero-poster")
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(page.locator("[data-page-loader]")).toHaveCount(0);
});

test("header hides scrolling down, returns scrolling up, and stays available to keyboard users", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("[data-page-loader]")).toHaveCount(0);
  const header = page.locator(".agency-header");
  await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll-hidden", "true");
  await expect
    .poll(() =>
      header.evaluate((element) => element.getBoundingClientRect().bottom),
    )
    .toBeLessThanOrEqual(0);
  await page.evaluate(() => scrollTo({ top: 450, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll-hidden", "false");
  await expect(
    header.getByRole("button", { name: "Open menu" }),
  ).toBeInViewport();
  await page.evaluate(() => scrollTo({ top: 800, behavior: "instant" }));
  await expect(header).toHaveAttribute("data-scroll-hidden", "true");
  await header.getByRole("button", { name: "Open menu" }).focus();
  await expect(header).toHaveAttribute("data-scroll-hidden", "false");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(header.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("loader releases the page even if the opening asset never finishes", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/media/hero/*/000.avif", async (route) => {
    await pending;
    await route.abort();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("[data-page-loader]")).toBeVisible();
  await expect(page.locator("[data-page-loader]")).toHaveCount(0, {
    timeout: 6000,
  });
  release();
  await expect(
    page.getByRole("button", { name: "Open menu" }),
  ).toBeInViewport();
});
