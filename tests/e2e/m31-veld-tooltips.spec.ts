import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("een tooltip bij een invulveld opent en sluit op drie manieren", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/tool/code");

  await page.getByRole("button", { name: "Instellen", exact: true }).click();

  const veld = page
    .locator(".veld")
    .filter({ has: page.getByLabel("Volgorde", { exact: true }) })
    .first();
  const knop = veld.getByRole("button", { name: "Uitleg", exact: true });
  const tip = veld.getByRole("tooltip");

  await expect(tip).toHaveCount(0);

  await knop.click();
  await expect(knop).toHaveAttribute("aria-expanded", "true");
  await expect(tip).toBeVisible();
  await expect(
    tip.getByRole("link", { name: "Lees meer in de documentatie" }),
  ).toHaveAttribute(
    "href",
    "https://pandaqi.github.io/pq-widm/tools/code#een-reeks",
  );

  await knop.click();
  await expect(knop).toHaveAttribute("aria-expanded", "false");
  await expect(tip).toHaveCount(0);

  await knop.click();
  await expect(tip).toBeVisible();
  await page
    .getByRole("heading", { name: "Code instellen", exact: true })
    .click();
  await expect(tip).toHaveCount(0);

  await knop.click();
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
});
