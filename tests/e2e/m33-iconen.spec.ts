import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("de navigatie, editor-tabs en hoofdknoppen hebben een icoon", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  const nav = page.getByRole("navigation", { name: "Hoofdnavigatie" });
  for (const naam of ["Home", "Editor", "Hulp", "Thema", "Instellingen"]) {
    await expect(
      nav.getByRole("link", { name: naam, exact: true }).locator("svg"),
    ).toBeVisible();
  }

  await page.goto("/editor/");
  for (const naam of ["Tekst", "Vorm", "Code", "Naslag"]) {
    await expect(
      page.getByRole("tab", { name: naam, exact: true }).locator("svg"),
    ).toBeVisible();
  }
  await expect(
    page
      .getByRole("button", { name: "Download .widm", exact: true })
      .locator("svg"),
  ).toBeVisible();

  await page.goto("/tool/code");
  await expect(
    page
      .getByRole("button", { name: "Hulpmiddel instellen", exact: true })
      .locator("svg"),
  ).toBeVisible();

  await page.setViewportSize({ width: 320, height: 800 });
  await expect(
    page.getByRole("button", { name: "Menu" }).locator("svg"),
  ).toBeVisible();
});
