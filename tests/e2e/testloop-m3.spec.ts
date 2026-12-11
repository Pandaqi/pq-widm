import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("de testloop toont controles en past op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await seedAlleenLokaal(page);
  await page.goto("/editor/");
  await page.getByRole("button", { name: "Testloop", exact: true }).click();

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toBeVisible();
  await expect(dialoog.getByText("Opdrachten", { exact: true })).toBeVisible();
  await expect(
    dialoog.getByText("Controleer", { exact: true }).first(),
  ).toBeVisible();
  await expect(
    dialoog.getByText("Ingesteld", { exact: true }).first(),
  ).toBeVisible();
  await expect(dialoog.getByText("Alle stappen", { exact: true })).toBeVisible();

  const dialoogOverloop = await dialoog.evaluate(
    (element) => element.scrollWidth > element.clientWidth + 1,
  );
  expect(dialoogOverloop).toBe(false);

  const paginaOverloop = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(paginaOverloop).toBe(false);
});
