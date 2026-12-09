import { expect, test } from "@playwright/test";

test("onbevestigde vormwijzigingen overleven het verlaten van de editor", async ({
  page,
}) => {
  await page.goto("/#/editor");
  await expect(
    page.getByRole("heading", { name: "Pakket schrijven" }),
  ).toBeVisible();

  await page.getByRole("tab", { name: "Vorm" }).click();
  const naam = page.locator("#vorm-pakket-naam");
  await naam.fill("Bewaard");
  await expect(naam).toHaveValue("Bewaard");

  await page.locator(".site-nav").getByRole("link", { name: "Home" }).click();
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();

  await page.locator(".site-nav").getByRole("link", { name: "Editor" }).click();
  await expect(
    page.getByRole("tab", { name: "Vorm" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("status")).toContainText(
    "onbevestigde vormwijzigingen zijn hersteld",
  );
  await expect(page.locator("#vorm-pakket-naam")).toHaveValue("Bewaard");

  // Annuleren in de normalisatiedialoog laat de vormstand en de wijziging staan.
  await page.getByRole("tab", { name: "Tekst" }).click();
  await expect(
    page.getByRole("heading", { name: "Dit verandert er in je tekst" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Annuleer" }).click();
  await expect(
    page.getByRole("tab", { name: "Vorm" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#vorm-pakket-naam")).toHaveValue("Bewaard");

  // Bevestigen schrijft de wijziging naar de tekststand.
  await page.getByRole("tab", { name: "Tekst" }).click();
  await page.getByRole("button", { name: "Toch doorgaan" }).click();
  await expect(
    page.getByRole("tab", { name: "Tekst" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('textarea[aria-label="Pakkettekst"]')).toHaveValue(
    /Naam => Bewaard/,
  );
});
