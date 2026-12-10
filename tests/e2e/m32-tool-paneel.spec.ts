import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("het instelpaneel op de toolpagina staat dicht en klapt open", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/tool/code");

  const kop = page.getByRole("heading", {
    name: "Code instellen",
    exact: true,
  });
  const uitleg = page.getByText(
    "Pas dit hulpmiddel hier aan. De weergave eronder verandert meteen.",
  );
  const formulier = page.getByLabel("Eigenschap toevoegen…");
  const uitklappen = page.getByRole("button", {
    name: "Uitklappen",
    exact: true,
  });

  await expect(kop).toBeVisible();
  await expect(uitleg).toBeVisible();
  await expect(uitklappen).toHaveAttribute("aria-expanded", "false");
  await expect(formulier).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "De code", exact: true }),
  ).toBeVisible();

  await uitklappen.click();
  const klaar = page.getByRole("button", { name: "Klaar", exact: true });
  await expect(klaar).toHaveAttribute("aria-expanded", "true");
  await expect(formulier).toBeVisible();

  await klaar.click();
  await expect(
    page.getByRole("button", { name: "Uitklappen", exact: true }),
  ).toHaveAttribute("aria-expanded", "false");
  await expect(formulier).toHaveCount(0);

  await page.getByRole("button", { name: "Instellen", exact: true }).click();
  await expect(formulier).toBeVisible();
});
