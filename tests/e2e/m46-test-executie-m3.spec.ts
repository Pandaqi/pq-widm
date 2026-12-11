import { expect, test } from "@playwright/test";
import { seedTestExecutieSessie } from "./helpers";

test("de gekozen testafvaller gaat mee naar de executie", async ({ page }) => {
  await seedTestExecutieSessie(page, "Bram");
  await page.goto("/spelleider/?als=spelleider");

  await expect(
    page.getByRole("heading", { name: "De executie", exact: true }),
  ).toBeVisible();

  const rij = page
    .locator('.executie-paneel [data-speler="Bram"]')
    .first();
  await expect(rij).toContainText(/afvaller/i);
});
