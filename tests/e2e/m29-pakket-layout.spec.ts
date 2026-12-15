import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("het pakketdetail groepeert de kop en maakt spelers groot", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  await page.locator(".start-kaart--demo").click();
  await expect(page).toHaveURL(/\/pakket\//);
  await expect(
    page.getByRole("heading", {
      name: "De Verdwenen Burgemeester",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".pakket-kop")).toBeVisible();
  await expect(page.locator(".pakket-meta")).toBeVisible();

  const kopGap = await page
    .locator(".pakket-kop")
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).rowGap));
  expect(kopGap).toBeLessThanOrEqual(10);

  // Elk opdrachtblok is een echte, inklapbare sectie met dezelfde kopstijl.
  const eersteOpdracht = page.locator(".pakket-detail .opdracht").first();
  const opdrachtKnop = eersteOpdracht.locator(
    ":scope > .paneel-kop > .paneel-inklap",
  );
  await expect(opdrachtKnop).toBeVisible();
  await expect(eersteOpdracht.locator(".toolblok").first()).toBeVisible();
  await opdrachtKnop.click();
  await expect(eersteOpdracht.locator(".toolblok").first()).toBeHidden();
  await opdrachtKnop.click();

  const startKnop = page.getByRole("button", {
    name: "Start avond",
    exact: true,
  });
  const breedte = await startKnop.evaluate((element) => ({
    knop: element.getBoundingClientRect().width,
    ouder: element.parentElement?.getBoundingClientRect().width ?? 0,
  }));
  expect(breedte.knop).toBeGreaterThan(breedte.ouder * 0.95);

  const avatar = page.locator(".pakket-avatar").first();
  await expect(avatar).toBeVisible();
  const avatarBox = await avatar.boundingBox();
  expect(avatarBox?.width ?? 0).toBeGreaterThanOrEqual(32);

  const naamFont = await page
    .locator(".pakket-speler-naam")
    .first()
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
  expect(naamFont).toBeGreaterThanOrEqual(16);

  await page.setViewportSize({ width: 320, height: 800 });
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
