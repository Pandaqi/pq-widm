import { expect, test, type Page } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

async function naarControle(page: Page): Promise<void> {
  await page.goto("/nieuw/");
  await page.getByRole("button", { name: "Volgende", exact: true }).click();
  await page.getByRole("button", { name: "Volgende", exact: true }).click();

  // De eerste opdracht heeft standaard de timer. Zet de test erbij, zodat
  // het overzicht ook een tool zonder inhoud laat zien.
  await page.getByRole("checkbox", { name: "Test", exact: true }).check();
  await page
    .getByRole("button", { name: "Volgende", exact: true })
    .click();
  await page.getByRole("button", { name: "Volgende", exact: true }).click();
}

test("de wizardcontrole noemt spelers, opdrachten, tools, duur en pot", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await naarControle(page);

  await expect(
    page.getByRole("heading", { name: "Controleren", level: 2 }),
  ).toBeVisible();

  const overzicht = page.locator(".wizard-controle");
  await expect(overzicht).toBeVisible();
  await expect(overzicht).toContainText("Spelers (4)");
  await expect(overzicht).toContainText("Tiamo, Noor, Bram, Jada");
  await expect(overzicht).toContainText("Opdrachten: 1");
  await expect(overzicht).toContainText("Verwachte duur: 1u 30m");
  await expect(overzicht).toContainText(/Pot: €\s*0/);

  const opdracht = overzicht.locator(".wizard-controle-opdracht");
  await expect(opdracht).toContainText("De eerste opdracht");
  await expect(opdracht).toContainText("Timer");
  await expect(opdracht).toContainText("Duur 5m");
  await expect(opdracht).toContainText("Test");
  await expect(opdracht).toContainText("Nog geen vragen");

  await expect(overzicht).toContainText("Let op");
  await expect(overzicht).toContainText("Test heeft nog geen vragen");
  await expect(overzicht).toContainText(
    "Je kunt later altijd wisselen tussen spelen en editen.",
  );
});

test("de wizardcontrole waarschuwt voor een opdracht zonder hulpmiddelen", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/nieuw/");
  await page.getByRole("button", { name: "Volgende", exact: true }).click();
  await page.getByRole("button", { name: "Volgende", exact: true }).click();
  await page.getByRole("checkbox", { name: "Timer", exact: true }).uncheck();
  await page.getByRole("button", { name: "Volgende", exact: true }).click();
  await page.getByRole("button", { name: "Volgende", exact: true }).click();

  const overzicht = page.locator(".wizard-controle");
  await expect(overzicht).toContainText("Geen hulpmiddelen gekozen.");
  await expect(overzicht).toContainText(
    "De eerste opdracht heeft geen hulpmiddelen.",
  );
});

test("de wizardcontrole past op 320 pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedAlleenLokaal(page);
  await naarControle(page);

  await expect(page.locator(".wizard-controle")).toBeVisible();
  await geenOverloop(page, "de wizardcontrole");
});
