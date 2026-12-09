import { expect, test } from "@playwright/test";
import { seedSpellenSessie, SPELLEN_MINIMAAL_WIDM } from "./helpers";

test("een uitgeschakeld systeem heeft geen tab of teller", async ({ page }) => {
  await seedSpellenSessie(page, SPELLEN_MINIMAAL_WIDM);
  await page.goto("/tool/spellen");

  await expect(page.getByRole("tab", { name: "Spel" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Kas" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Bezit" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Veiling" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Koffers" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Bom" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Dilemma" })).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Jury" })).toHaveCount(0);
});
