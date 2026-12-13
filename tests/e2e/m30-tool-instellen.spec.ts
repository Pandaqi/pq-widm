import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("een concept-hulpmiddel is direct in te stellen en te testen", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/tool/code");

  await expect(
    page.getByRole("heading", { name: "De code", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Deze code heeft nog geen sloten.")).toBeVisible();

  await page.getByRole("button", { name: "Hulpmiddel instellen", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Code instellen", exact: true }),
  ).toBeVisible();

  await page.getByLabel("Eigenschap toevoegen…").selectOption({ label: "Slot" });
  // Het nieuwe slot krijgt geen focus en de pagina springt niet naar beneden.
  await expect(page.locator("#vorm-record-0-0-0-code")).not.toBeFocused();
  await expect(page.getByLabel("Eigenschap toevoegen…")).not.toBeFocused();
  await page.locator("#vorm-record-0-0-0-code").fill("1234");

  // Ook een knop die iets verwijdert legt zichzelf uit bij hover.
  await page
    .locator(".vorm-records fieldset")
    .first()
    .getByRole("button", { name: "Verwijderen", exact: true })
    .hover();
  await expect(page.getByRole("tooltip")).toContainText(
    "Verwijdert dit onderdeel",
  );

  await page.getByRole("button", { name: "Klaar", exact: true }).click();
  await expect(page.getByText("Deze code heeft nog geen sloten.")).toBeHidden();
  await expect(page.getByText("Slot 1 van 1")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Verstuur", exact: true }),
  ).toBeVisible();
});
