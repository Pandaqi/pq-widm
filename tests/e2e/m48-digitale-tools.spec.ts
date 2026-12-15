import { expect, test } from "@playwright/test";
import {
  openPaneel,
  proefSessie,
  seedAlleenLokaal,
  seedAllePanelen,
  seedSessie,
} from "./helpers";

/** Een actieve sessie waarvan het pakket de digitale lobby expliciet uitzet. */
async function seedZonderDigitaleTools(page: import("@playwright/test").Page) {
  const sessie = proefSessie();
  sessie.pakket.tekst =
    "# Pakket\nNaam => Testpakket\nDigitaleTools => Nee\n";
  await page.addInitScript((data) => {
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({ versie: 1, sessies: [data], actief: data.id }),
    );
  }, sessie);
  await seedAlleenLokaal(page);
  await seedAllePanelen(page);
}

test("de pakketinstelling Digitale lobby staat uit en blijft bewaard", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();

  const paneel = page.getByRole("region", { name: "Digitale lobby" });
  await expect(paneel).toBeVisible();

  const schakelaar = paneel.getByRole("checkbox", {
    name: "Digitale lobby en verbinding",
  });
  await expect(schakelaar).not.toBeChecked();
  await expect(paneel).toContainText("handmatig");

  await schakelaar.check();
  await expect(schakelaar).toBeChecked();
  await expect(paneel).toContainText("beschikbaar");

  const tekst = await page.evaluate(() => {
    const data = JSON.parse(
      localStorage.getItem("pqwidm:pakketten") ?? "[]",
    ) as Array<{ tekst?: string }>;
    return data[0]?.tekst ?? "";
  });
  expect(tekst).toContain("DigitaleTools => Ja");

  await page.reload();
  await expect(page.locator(".pakket-detail")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "Digitale lobby" })
      .getByRole("checkbox", { name: "Digitale lobby en verbinding" }),
  ).toBeChecked();
});

test("de startwizard zet de digitale lobby aan", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();

  await page.getByRole("button", { name: "Start avond" }).click();
  const schakelaar = page.getByRole("checkbox", { name: "Digitale lobby" });
  await expect(schakelaar).not.toBeChecked();

  await schakelaar.check();
  await expect(schakelaar).toBeChecked();
  const tekst = await page.evaluate(() => {
    const data = JSON.parse(
      localStorage.getItem("pqwidm:pakketten") ?? "[]",
    ) as Array<{ tekst?: string }>;
    return data[0]?.tekst ?? "";
  });
  expect(tekst).toContain("DigitaleTools => Ja");
});

test("zonder digitale tools verdwijnen lobby, deelnemers en verbinding", async ({
  page,
}) => {
  await seedZonderDigitaleTools(page);
  await page.goto("/");

  await expect(page.locator(".dashboard")).toBeVisible();
  await expect(page.locator(".lobby-kop")).toHaveCount(0);
  await expect(page.locator(".kamer-paneel")).toHaveCount(0);
  await expect(page.locator(".deelnemers-paneel")).toHaveCount(0);
  await expect(page.locator(".verbinding-diagnose")).toHaveCount(0);

  await page
    .locator(".dashboard")
    .getByRole("button", { name: "Kies welke panelen zichtbaar zijn" })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Lobby", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "Deelnemers", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "Geen verbinding?", exact: true }),
  ).toHaveCount(0);
});

test("met digitale tools blijven lobby en deelnemers beschikbaar", async ({
  page,
}) => {
  await seedSessie(page);
  await page.goto("/spelleider/?als=spelleider");

  await expect(page.locator(".lobby-kop")).toBeVisible();
  await expect(page.locator(".kamer-paneel")).toBeVisible();
  await expect(page.locator(".deelnemers-paneel")).toBeVisible();
  await expect(page.locator(".verbinding-diagnose")).toBeVisible();
});

test("na het verlaten van een pakket is een hulpmiddel weer los", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();

  await page.goto("/");
  const hubRegio = page.getByRole("region", {
    name: "Je bent aan het editen",
  });
  await expect(
    hubRegio.getByRole("button", { name: "Stop met editen" }),
  ).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await hubRegio.getByRole("button", { name: "Stop met editen" }).click();
  await expect(
    page.getByRole("region", { name: "Waar wil je beginnen?" }),
  ).toBeVisible();

  await openPaneel(page, "Hulpmiddelen");
  await page.getByRole("link", { name: /^Timer/ }).click();

  await expect(
    page.getByRole("heading", { name: "Dit hulpmiddel staat nog los" }),
  ).toBeVisible();
  await expect(page.getByText("Onderdeel van een pakket")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Maak een pakket met dit hulpmiddel" }),
  ).toBeVisible();
});
