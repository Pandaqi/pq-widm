import { expect, test } from "@playwright/test";
import { seedM21Sessie, seedTestSessie, seedAllePanelen } from "./helpers";

test("het testpaneel gebruikt de gedeelde spelersweergave", async ({ page }) => {
  await seedAllePanelen(page);
  await seedTestSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  await page.getByRole("button", { name: "Start de test" }).click();

  const lijst = page.locator(
    '.test-paneel [data-spelersweergave="gedeeld"]',
  );
  await expect(lijst).toBeVisible();
  await expect(lijst.locator(".speler-rij")).toHaveCount(4);
  await expect(lijst.locator(".speler-avatar").first()).toHaveText(/^[A-Z]$/);
  await expect(lijst).toContainText("Tiamo");
});

test("de hintwinkel gebruikt dezelfde gedeelde spelersweergave", async ({
  page,
}) => {
  await seedM21Sessie(page);
  await page.goto("/tool/hints");

  const lijst = page.locator('[data-spelersweergave="gedeeld"]');
  await expect(lijst).toBeVisible();
  await expect(lijst.locator(".speler-rij")).toHaveCount(3);
  await expect(lijst.getByRole("button", { name: "Tiamo" })).toBeVisible();

  await page.setViewportSize({ width: 320, height: 900 });
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
