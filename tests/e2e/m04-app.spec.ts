import { expect, test } from "@playwright/test";
import { seedSessie } from "./helpers";

test("rol-tabs openen het scherm en de spelerspagina met dezelfde kamer", async ({
  page,
}) => {
  await seedSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  await expect(page.getByRole("heading", { name: "Lobby" })).toBeVisible();

  const schermBelofte = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Open als scherm" }).click();
  const scherm = await schermBelofte;
  await expect(scherm).toHaveURL(/\/scherm\/\?als=scherm&kamer=4F7K2M/);
  await expect(
    scherm.getByRole("heading", { name: "De Testavond" }),
  ).toBeVisible();

  const spelerBelofte = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Bekijk als speler" }).click();
  const speler = await spelerBelofte;
  await expect(speler).toHaveURL(/\/speler\/\?als=speler&kamer=4F7K2M/);
  await expect(speler.getByRole("button", { name: "Tiamo" })).toBeVisible();
});

test("een speler of scherm ziet de spelleiderspagina niet", async ({ page }) => {
  await page.goto("/instellingen/?als=speler");
  await expect(
    page.getByRole("heading", { name: "Deze pagina is voor de spelleider" }),
  ).toBeVisible();
  await page.goto("/spelleider/?als=scherm");
  await expect(
    page.getByRole("heading", { name: "Deze pagina is voor de spelleider" }),
  ).toBeVisible();
});

test("de instelling voor media van spelers staat standaard uit", async ({
  page,
}) => {
  await page.goto("/instellingen");
  const vak = page.getByLabel("Bestanden van spelers accepteren");
  await expect(vak).not.toBeChecked();
  await vak.check();
  await page.reload();
  await expect(
    page.getByLabel("Bestanden van spelers accepteren"),
  ).toBeChecked();
});

test("grote tekst blijft bewaard na een herlaad", async ({ page }) => {
  await page.goto("/instellingen");
  const vak = page.getByLabel("Grote tekst");
  await expect(vak).not.toBeChecked();
  await vak.check();
  await expect(page.locator("html")).toHaveAttribute("data-grote-tekst", "aan");

  await page.reload();
  await expect(page.getByLabel("Grote tekst")).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-grote-tekst", "aan");
});

test("alles wissen ruimt de lokale gegevens op", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "pqwidm:v1:sessies",
      JSON.stringify({
        versie: 1,
        sessies: [
          {
            formaat: "widm-sessie",
            versie: 1,
            id: "wis-mij",
            naam: "Wis mij",
            status: "actief",
            aangemaakt: "2026-12-06T19:00:00.000Z",
            bijgewerkt: "2026-12-06T19:00:00.000Z",
            appVersie: "0.1.0",
            pakket: { naam: "Test", tekst: "# Test", thema: "basis" },
            spelers: [{ naam: "Tiamo" }],
            thema: "basis",
            pot: 0,
            resultaten: [],
            log: [],
            extra: {},
          },
        ],
        actief: "wis-mij",
      }),
    );
    localStorage.setItem(
      "pqwidm:v1:instellingen",
      JSON.stringify({ groteTekst: true }),
    );
  });
  await page.goto("/instellingen");

  const vragen: string[] = [];
  page.on("dialog", async (dialoog) => {
    vragen.push(dialoog.message());
    await dialoog.accept();
  });
  await page.getByRole("button", { name: "Alles wissen" }).click();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("pqwidm:v1:sessies")),
    )
    .toBeNull();
  expect(vragen).toHaveLength(2);
  expect(
    await page.evaluate(() => localStorage.getItem("pqwidm:v1:instellingen")),
  ).toBeNull();
});

for (const breedte of [320, 640]) {
  test(`geen horizontale scroll bij ${breedte} pixels`, async ({ page }) => {
    await page.setViewportSize({ width: breedte, height: 800 });
    await seedSessie(page);
    for (const pad of ["/", "/instellingen", "/spelleider"]) {
      await page.goto(pad);
      await expect(page.locator("main")).toBeVisible();
      const overloop = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overloop, `overloop op ${pad}`).toBeLessThanOrEqual(1);
    }
  });
}

test("de navigatie klapt uit op een smal scherm", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await seedSessie(page);
  await page.goto("/");

  const knop = page.getByRole("button", { name: "Menu" });
  const nav = page.locator(".site-nav");
  await expect(knop).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toBeHidden();

  await knop.click();
  await expect(knop).toHaveAttribute("aria-expanded", "true");
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(knop).toHaveAttribute("aria-expanded", "false");
  await expect(nav).toBeHidden();

  await knop.click();
  await nav.getByRole("link", { name: "Instellingen" }).click();
  await expect(knop).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("de header blijft compact op breed en smal", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");

  const hoogte = await page
    .locator(".site-header")
    .evaluate((element) => element.getBoundingClientRect().height);
  expect(hoogte, "hoogte van de header op een breed scherm").toBeLessThanOrEqual(54);

  await page.setViewportSize({ width: 320, height: 800 });
  const mobieleHoogte = await page
    .locator(".site-header")
    .evaluate((element) => element.getBoundingClientRect().height);
  expect(mobieleHoogte, "hoogte van de header op een smal scherm").toBeLessThanOrEqual(60);
  await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
});

test("print verbergt de navigatie en houdt de inhoud", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".site-footer")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Bereid je avond voor." }),
  ).toBeVisible();
});

test("na een routewissel gaat de focus naar de paginakop", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Thema", exact: true }).click();
  const kop = page.getByRole("heading", { name: "Thema", level: 1 });
  await expect(kop).toBeVisible();
  await expect(kop).toBeFocused();
});

test("de skip-link zet de focus in de inhoud", async ({ page }) => {
  await seedSessie(page);
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#main :focus")).toBeVisible();
});
