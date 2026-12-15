import { expect, test } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

test("de hub houdt de lange lijsten inklapbaar", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");

  const start = page.getByRole("region", { name: "Waar wil je beginnen?" });
  const galerij = page.getByRole("region", { name: "Galerij" });
  const hulpmiddelen = page.getByRole("region", { name: "Hulpmiddelen" });
  const pakketten = page.getByRole("region", { name: "Pakketten" });
  const startKnop = start.locator(".paneel-inklap");
  const galerijKnop = galerij.locator(".paneel-inklap");
  const hulpmiddelenKnop = hulpmiddelen.locator(".paneel-inklap");
  const pakkettenKnop = pakketten.locator(".paneel-inklap");

  // Alleen de eerste sectie is open. De lange lijsten wachten op een klik.
  await expect(startKnop).toHaveAttribute("aria-expanded", "true");
  await expect(galerijKnop).toHaveAttribute("aria-expanded", "false");
  await expect(hulpmiddelenKnop).toHaveAttribute("aria-expanded", "false");
  await expect(pakkettenKnop).toHaveAttribute("aria-expanded", "false");
  await expect(
    galerij.getByRole("heading", { name: "De Verdwenen Burgemeester" }),
  ).toBeHidden();
  await expect(
    pakketten.getByRole("heading", { name: "Zelf schrijven" }),
  ).toBeHidden();

  await galerijKnop.click();
  await expect(galerijKnop).toHaveAttribute("aria-expanded", "true");
  await expect(
    galerij.getByRole("heading", { name: "De Verdwenen Burgemeester" }),
  ).toBeVisible();

  await hulpmiddelenKnop.click();
  await expect(hulpmiddelenKnop).toHaveAttribute("aria-expanded", "true");
  await expect(hulpmiddelen.locator(".tool-rij")).toHaveCount(4);
  await expect(
    hulpmiddelen.getByPlaceholder("Zoek een hulpmiddel"),
  ).toBeHidden();
  // Zonder eigen pakket is er niets om op te filteren.
  await expect(
    hulpmiddelen.getByRole("button", {
      name: "Alle hulpmiddelen",
      exact: true,
    }),
  ).toBeHidden();

  await hulpmiddelen
    .getByRole("button", { name: /Meer hulpmiddelen/ })
    .click();
  await expect(
    hulpmiddelen.getByPlaceholder("Zoek een hulpmiddel"),
  ).toBeVisible();

  await hulpmiddelenKnop.click();
  await expect(hulpmiddelenKnop).toHaveAttribute("aria-expanded", "false");
  await expect(
    hulpmiddelen.getByPlaceholder("Zoek een hulpmiddel"),
  ).toBeHidden();

  // De keuze blijft na een herlaad bij dit paneel.
  await page.reload();
  await expect(startKnop).toHaveAttribute("aria-expanded", "true");
  await expect(galerijKnop).toHaveAttribute("aria-expanded", "true");
  await expect(hulpmiddelenKnop).toHaveAttribute("aria-expanded", "false");

  await pakkettenKnop.click();
  await expect(pakkettenKnop).toHaveAttribute("aria-expanded", "true");
  await expect(
    pakketten.getByRole("heading", { name: "Zelf schrijven" }),
  ).toBeVisible();
  await pakkettenKnop.click();
  await expect(pakkettenKnop).toHaveAttribute("aria-expanded", "false");
  await expect(
    pakketten.getByRole("heading", { name: "Zelf schrijven" }),
  ).toBeHidden();
});

test("de vormstand opent alleen het pakket en de rest op verzoek", async ({
  page,
}) => {
  await page.goto("/editor/");
  await page.getByRole("tab", { name: "Vorm", exact: true }).click();

  const pakket = page.locator('section[aria-labelledby="vorm-pakket-kop"]');
  const spelers = page.locator('section[aria-labelledby="vorm-spelers-kop"]');
  const opdrachten = page.locator('section[aria-labelledby="vorm-opdrachten-kop"]');
  const pakketKnop = pakket.locator(".paneel-inklap");
  const spelersKnop = spelers.locator(".paneel-inklap");
  const opdrachtenKnop = opdrachten.locator(".paneel-inklap");

  await expect(pakketKnop).toHaveAttribute("aria-expanded", "true");
  await expect(spelersKnop).toHaveAttribute("aria-expanded", "false");
  await expect(opdrachtenKnop).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#vorm-pakket-naam")).toBeVisible();
  await expect(page.locator("#vorm-mol")).toBeHidden();
  await expect(page.locator("#vorm-opdracht-0-naam")).toBeHidden();
  await expect(
    spelers.getByRole("button", { name: "Speler toevoegen", exact: true }),
  ).toBeHidden();
  await expect(
    opdrachten.getByRole("button", { name: "Opdracht toevoegen", exact: true }),
  ).toBeHidden();

  await spelersKnop.click();
  await expect(spelersKnop).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#vorm-mol")).toBeVisible();
  await expect(
    spelers.getByRole("button", { name: "Speler toevoegen", exact: true }),
  ).toBeVisible();

  await opdrachtenKnop.click();
  await expect(opdrachtenKnop).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#vorm-opdracht-0-naam")).toBeVisible();
  await expect(
    opdrachten.getByRole("button", { name: "Opdracht toevoegen", exact: true }),
  ).toBeVisible();

  await pakketKnop.click();
  await expect(pakketKnop).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#vorm-pakket-naam")).toBeHidden();

  // Elke sectie onthoudt zijn eigen stand.
  await page.reload();
  await page.getByRole("tab", { name: "Vorm", exact: true }).click();
  await expect(pakketKnop).toHaveAttribute("aria-expanded", "false");
  await expect(spelersKnop).toHaveAttribute("aria-expanded", "true");
  await expect(opdrachtenKnop).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#vorm-pakket-naam")).toBeHidden();
  await expect(page.locator("#vorm-mol")).toBeVisible();
  await expect(page.locator("#vorm-opdracht-0-naam")).toBeVisible();
});
