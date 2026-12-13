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
  const instellen = page.getByRole("button", {
    name: "Hulpmiddel instellen",
    exact: true,
  });

  await expect(kop).toBeVisible();
  await expect(uitleg).toBeVisible();
  await expect(instellen).toHaveAttribute("aria-expanded", "false");
  await expect(formulier).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "De code", exact: true }),
  ).toBeVisible();

  await instellen.click();
  const klaar = page.getByRole("button", { name: "Klaar", exact: true });
  await expect(klaar).toHaveAttribute("aria-expanded", "true");
  await expect(formulier).toBeVisible();

  await klaar.click();
  await expect(instellen).toHaveAttribute("aria-expanded", "false");
  await expect(formulier).toHaveCount(0);

  await instellen.click();
  await expect(formulier).toBeVisible();
});
