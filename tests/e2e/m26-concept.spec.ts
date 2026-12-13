import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("een concept uit een tool staat op de hub", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/tool/timer");

  await expect(
    page.getByRole("heading", { name: "Conceptpakket", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Ga naar de editor", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Ga dit pakket spelen", exact: true }),
  ).toBeVisible();

  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Bewaar als bestand", exact: true })
    .click();
  const bestand = await download;
  expect(bestand.suggestedFilename()).toMatch(/Mijn-avond\.widm$/i);
  await expect(
    page.getByText("Het pakket staat in je downloads.", { exact: true }),
  ).toBeVisible();

  // De editorknop opent meteen de editor met dit concept.
  await page.getByRole("link", { name: "Ga naar de editor", exact: true }).click();
  await expect(page).toHaveURL(/\/editor/);
  await expect(
    page.getByRole("heading", { name: "Pakket schrijven", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Mijn avond").first()).toBeVisible();

  // Een concept opent meteen de editmodus van dat pakket.
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Je bent aan het editen" }),
  ).toBeVisible();
  await expect(page.locator(".pakket-naam")).toHaveText("Mijn avond");

  // In de editmodus staan geen speelhulpmiddelen in de header.
  await expect(page.locator('.site-nav a[href*="/tool/"]')).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".pakket-naam")).toHaveText("Mijn avond");

  // Nog een tool openen mag geen tweede concept maken.
  await page.goto("/tool/timer");
  await expect(
    page.getByRole("heading", { name: "Conceptpakket", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.locator(".pakket-naam")).toHaveText("Mijn avond");
  await expect(page.locator(".pakket-naam")).toHaveCount(1);
});
