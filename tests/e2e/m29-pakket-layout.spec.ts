import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("het pakketdetail groepeert de kop en maakt spelers groot", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  await page.getByRole("button", { name: "Probeer de demo", exact: true }).click();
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
