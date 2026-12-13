import { expect, test } from "@playwright/test";
import { openPaneel, seedAlleenLokaal } from "./helpers";

/**
 * De startpagina heeft één duidelijke hoofdactie. De andere manieren om te
 * beginnen blijven werken, maar staan rustiger in beeld.
 */
test("de startpagina heeft één hoofdactie en rustige andere acties", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  const start = page.locator(".start");
  await expect(start).toBeVisible();

  const hoofd = start.locator(".start-hoofd");
  await expect(
    hoofd.getByRole("button", { name: "Open de demo" }),
  ).toHaveClass(/knop--primair/);
  await expect(start.locator(".knop--primair")).toHaveCount(1);

  const nieuw = start.getByRole("link", { name: "Nieuwe avond maken" });
  const kies = start.getByRole("button", { name: "Kies pakket" });
  await expect(nieuw).toBeVisible();
  await expect(kies).toBeVisible();
  await expect(nieuw).toHaveClass(/start-link/);
  await expect(kies).toHaveClass(/start-link/);
  await expect(nieuw).not.toHaveClass(/knop--primair/);
  await expect(kies).not.toHaveClass(/knop--primair/);
});

test("de hulpmiddelen blijven bereikbaar als rustige links", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await openPaneel(page, "Hulpmiddelen");

  const hulpmiddelen = page.getByRole("region", { name: "Hulpmiddelen" });
  const timer = hulpmiddelen.getByRole("link", {
    name: "Begin met Timer",
    exact: true,
  });
  await expect(timer).toBeVisible();
  await expect(timer).toHaveClass(/tool-actie/);
  await expect(timer).not.toHaveClass(/knop--primair/);

  // Alle hulpmiddelen staan er nog.
  await expect(
    hulpmiddelen.getByRole("heading", { name: "Code", exact: true }),
  ).toBeVisible();
  await expect(
    hulpmiddelen.getByRole("heading", { name: "Rollen", exact: true }),
  ).toBeVisible();
});

test("de startpagina past op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedAlleenLokaal(page);
  await page.goto("/");

  await expect(page.locator(".start-hoofd")).toBeVisible();
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
