import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("een tooltip bij een invulveld opent en sluit op drie manieren", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/tool/code");

  await page.getByRole("button", { name: "Hulpmiddel instellen", exact: true }).click();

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

test("een tooltip aan de linkerkant blijft binnen het scherm", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedAlleenLokaal(page);
  await page.goto("/tool/code");
  await page.getByRole("button", { name: "Hulpmiddel instellen", exact: true }).click();

  const veld = page
    .locator(".veld")
    .filter({ has: page.getByLabel("Volgorde", { exact: true }) })
    .first();
  await veld.getByRole("button", { name: "Uitleg", exact: true }).click();

  const tip = page.getByRole("tooltip");
  await expect(tip).toBeVisible();
  const box = await tip.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(321);
});

test("tooltips zijn uit te zetten in de instellingen", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/instellingen");
  const schakelaar = page.getByRole("checkbox", {
    name: "Uitleg bij velden en knoppen",
    exact: true,
  });
  await expect(schakelaar).toBeChecked();
  await schakelaar.uncheck();

  await page.goto("/tool/code");
  await page.getByRole("button", { name: "Hulpmiddel instellen", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Uitleg", exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".tip")).toHaveCount(0);
});
