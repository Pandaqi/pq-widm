import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("de uitleg op de editor staat dicht en sluit weer", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/editor/");

  const kop = page.getByRole("heading", {
    name: "Pakket schrijven",
    exact: true,
  });
  await expect(kop).toBeVisible();
  await expect(
    kop.getByRole("button", { name: "Uitleg", exact: true }),
  ).toBeVisible();
  const knop = page.getByRole("button", { name: "Uitleg", exact: true }).first();
  const tip = page.getByRole("tooltip").first();

  await expect(tip).toBeHidden();

  await knop.click();
  await expect(tip).toBeVisible();
  await expect(
    tip.getByRole("link", { name: "Lees meer in de documentatie" }),
  ).toHaveAttribute(
    "href",
    "https://pandaqi.github.io/pq-widm/handleiding/editor",
  );

  await knop.click();
  await expect(tip).toBeHidden();

  await knop.click();
  await expect(tip).toBeVisible();
  await page.getByRole("heading", { name: "Controle", exact: true }).click();
  await expect(tip).toBeHidden();
});

test("de testloop opent zonder fout", async ({ page }) => {
  const fouten: string[] = [];
  page.on("pageerror", (fout) => fouten.push(fout.message));

  await seedAlleenLokaal(page);
  await page.goto("/editor/");
  await page.getByRole("button", { name: "Testloop", exact: true }).click();

  const dialoog = page.getByRole("dialog");
  await expect(dialoog).toBeVisible();
  await expect(
    dialoog.getByRole("heading", {
      name: "De Verdwenen Burgemeester",
      exact: true,
    }),
  ).toBeVisible();
  expect(fouten).toEqual([]);
});

test("de uitleg opent alleen automatisch als de instelling aan staat", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "pqwidm:v1:instellingen",
      JSON.stringify({ uitlegOpen: true }),
    );
  });
  await page.goto("/editor/");
  await expect(page.getByRole("tooltip").first()).toBeVisible();
});
