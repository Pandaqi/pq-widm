import { expect, test, type Page } from "@playwright/test";
import { KAMER, seedAlleenLokaal, seedTestSessie, seedAllePanelen } from "./helpers";

async function geenOverloop(page: Page, waar: string): Promise<void> {
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop, `overloop bij ${waar}`).toBeLessThanOrEqual(1);
}

test("een speler maakt de test en ziet na de onthulling het resultaat", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTestSessie(host);
  await host.goto("/spelleider/?als=spelleider");
  await expect(host.getByRole("heading", { name: "Lobby" })).toBeVisible();

  await host.getByText("Bekijk de vragen en goede antwoorden").click();
  await expect(host.getByText("Goed antwoord: Noor")).toBeVisible();
  await host.getByRole("button", { name: "Start de test" }).click();
  await expect(host.getByText("Bezig", { exact: true }).first()).toBeVisible();
  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "het testpaneel op 320 pixels");
  await host.setViewportSize({ width: 1280, height: 900 });

  const speler = await context.newPage();
  await seedAlleenLokaal(speler);
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}`);
  await speler.getByRole("button", { name: "Tiamo" }).click();
  await expect(
    speler.getByRole("heading", {
      name: "Je bent verbonden. Wacht tot de spelleider je toelaat.",
    }),
  ).toBeVisible();

  const wachtrij = host.locator("li.is-wacht", { hasText: "Tiamo" });
  await expect(wachtrij).toBeVisible();
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  // Een verbonden speler ziet geen lobby-uitleg meer.
  await expect(
    speler.getByRole("heading", { name: "Meedoen" }),
  ).toHaveCount(0);
  await expect(
    speler.getByRole("button", { name: "Begin met de test" }),
  ).toBeVisible();

  await speler.getByRole("button", { name: "Begin met de test" }).click();
  await expect(speler.locator(".site-header")).toBeHidden();
  await expect(speler.locator(".site-footer")).toBeHidden();
  const testBox = await speler.locator(".test-speler").boundingBox();
  const breedte = speler.viewportSize()?.width ?? 0;
  expect(
    Math.abs((testBox?.x ?? 0) - (breedte - (testBox?.x ?? 0) - (testBox?.width ?? 0))),
    "de testweergave staat gecentreerd",
  ).toBeLessThanOrEqual(2);
  const vraagKop = await speler
    .locator(".paneel.vraag h2")
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
  expect(vraagKop, "grootte van de vraagkop").toBeGreaterThanOrEqual(28);
  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "een testvraag op 320 pixels");
  await speler.setViewportSize({ width: 1280, height: 600 });
  await expect(
    speler.getByRole("button", { name: "Volgende" }),
    "de testknop staat zonder scrollen in beeld",
  ).toBeInViewport();
  const vraagInhoud = await speler.locator(".vraag-inhoud").boundingBox();
  const navigatie = await speler.locator(".navigatie").boundingBox();
  expect(
    navigatie?.y ?? 0,
    "de navigatie overlapt de vraaginhoud niet",
  ).toBeGreaterThanOrEqual((vraagInhoud?.y ?? 0) + (vraagInhoud?.height ?? 0) - 1);
  await speler.setViewportSize({ width: 1280, height: 900 });
  await speler.locator(".optie", { hasText: "Noor" }).click();
  await speler.getByRole("button", { name: "Volgende" }).click();
  await speler.locator(".invoer.getal").fill("3");
  await speler.getByRole("button", { name: "Volgende" }).click();
  await speler.locator(".optie", { hasText: "Saboteerde de klok" }).click();
  await speler.getByRole("button", { name: "Inleveren" }).click();

  await expect(
    speler.getByRole("heading", { name: "Je antwoorden zijn binnen" }),
  ).toBeVisible();
  await expect(
    speler.getByText("Doorgestuurd naar de spelleider."),
  ).toBeVisible();
  await expect(host.getByText("1 van 4 spelers klaar")).toBeVisible();

  await host.getByRole("button", { name: "Sluit de test" }).click();
  await host
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Sluit de test" })
    .click();
  await expect(host.getByText("Gesloten", { exact: true }).first()).toBeVisible();

  await host.getByRole("button", { name: "Geen afvaller" }).click();
  await host.getByRole("button", { name: "Onthul de uitslag" }).click();
  await host
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Onthul de uitslag" })
    .click();
  await expect(host.getByText("Onthuld", { exact: true }).first()).toBeVisible();

  await speler.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(speler, "het spelersresultaat op 320 pixels");
  await expect(speler.getByRole("heading", { name: "Jouw resultaat" })).toBeVisible();
  await expect(speler.locator(".score-grid").first()).toContainText("3");
  await expect(speler.locator(".ranglijst-speler")).toContainText("Tiamo");
  expect(
    await speler.locator(".uitkomst .resultaatblok").count(),
    "aantal herkenbare resultaatblokken",
  ).toBeGreaterThanOrEqual(2);

  await host.setViewportSize({ width: 320, height: 800 });
  await geenOverloop(host, "de uitslag op 320 pixels");
  await expect(
    host.locator(".test-paneel table").getByText("Tiamo", { exact: true }),
  ).toBeVisible();
  const hostRij = host.locator(".test-paneel tbody tr", { hasText: "Tiamo" });
  await expect(hostRij.locator("td").nth(2)).toHaveText("3");

  await speler.getByRole("button", { name: "Terug naar de lobby" }).click();
  await expect(speler.locator(".site-header")).toBeVisible();
  await expect(
    speler.getByRole("heading", { name: "Je bent er." }),
  ).toBeVisible();

  await context.close();
});

test("een losse speler levert een bestand dat de host inleest", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTestSessie(host, "los");
  await host.goto("/spelleider/?als=spelleider");
  await host.getByRole("button", { name: "Start de test" }).click();

  const losLink = await host
    .getByRole("link", { name: "Open losse test" })
    .getAttribute("href");
  expect(losLink).toContain("los=");
  await expect(
    host.getByRole("button", { name: "Open een speler" }),
  ).toHaveCount(0);
  await expect(host.getByRole("heading", { name: "Kamercode" })).toHaveCount(0);

  const los = await context.newPage();
  await los.goto(losLink!);
  await los.getByRole("button", { name: "Tiamo" }).click();
  await los.getByRole("button", { name: "Begin met de test" }).click();
  await expect(los.locator(".site-header")).toBeHidden();
  await expect(
    los.getByRole("button", { name: "Antwoord weg" }),
  ).toHaveCount(0);
  await los.getByRole("button", { name: "Joker" }).click();
  await expect(los.getByText("Troeven op: 1 van 1.")).toBeVisible();
  await expect(los.getByRole("button", { name: "Joker" })).toBeDisabled();

  await los.locator(".optie", { hasText: "Noor" }).click();
  await los.getByRole("button", { name: "Volgende" }).click();
  await los.locator(".invoer.getal").fill("3");
  await los.getByRole("button", { name: "Volgende" }).click();
  await los.locator(".optie", { hasText: "Saboteerde de klok" }).click();
  await los.getByRole("button", { name: "Inleveren" }).click();
  await expect(
    los.getByText(
      "Klaar. Download je resultaat en geef het bestand aan de spelleider.",
    ),
  ).toBeVisible();

  const [download] = await Promise.all([
    los.waitForEvent("download"),
    los.getByRole("button", { name: "Download mijn resultaat" }).click(),
  ]);
  const bestand = await download.path();
  expect(bestand).toBeTruthy();

  await host.getByRole("button", { name: "Sluit de test" }).click();
  await host
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Sluit de test" })
    .click();
  await host
    .locator('.test-paneel input[type="file"]')
    .setInputFiles(bestand!);
  await expect(host.getByText("Resultaat van Tiamo ingelezen.")).toBeVisible();
  await expect(
    host.locator(".test-paneel table").getByText("Tiamo", { exact: true }),
  ).toBeVisible();
  const hostRij = host.locator(".test-paneel tbody tr", { hasText: "Tiamo" });
  await expect(hostRij.locator("td").nth(2)).toHaveText("4");

  await context.close();
});

test("gedeeld spelen op één apparaat gaat automatisch verder", async ({
  browser,
}) => {
  const context = await browser.newContext();
  const host = await context.newPage();
  await seedAllePanelen(host);
  await seedTestSessie(host, "gedeeld");
  await host.goto("/spelleider/?als=spelleider");
  await expect(
    host.getByRole("button", { name: "Speel met dit apparaat" }),
  ).toBeVisible();
  await host.getByRole("button", { name: "Start de test" }).click();

  const speler = await context.newPage();
  await seedTestSessie(speler, "gedeeld");
  await speler.goto(`/speler/?als=speler&kamer=${KAMER}&gedeeld=1`);
  await speler.getByRole("button", { name: "Tiamo" }).click();
  const wachtrij = host.locator("li.is-wacht", { hasText: "Tiamo" });
  await wachtrij.getByRole("button", { name: "Toelaten" }).click();
  await speler.getByRole("button", { name: "Begin met de test" }).click();

  await speler.locator(".optie", { hasText: "Noor" }).click();
  await speler.getByRole("button", { name: "Volgende" }).click();
  await expect(speler.getByRole("button", { name: "Vorige" })).toHaveCount(0);
  await speler.locator(".invoer.getal").fill("3");
  await speler.getByRole("button", { name: "Volgende" }).click();
  await speler.locator(".optie", { hasText: "Saboteerde de klok" }).click();
  await speler.getByRole("button", { name: "Inleveren" }).click();
  await expect(
    speler.getByText("Doorgestuurd naar de spelleider."),
  ).toBeVisible();

  await host.getByRole("button", { name: "Sluit de test" }).click();
  await host
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Sluit de test" })
    .click();
  await host.getByRole("button", { name: "Geen afvaller" }).click();
  await host.getByRole("button", { name: "Onthul de uitslag" }).click();
  await host
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Onthul de uitslag" })
    .click();

  await expect(
    speler.getByRole("heading", { name: "Jouw resultaat" }),
  ).toBeVisible();
  await expect(
    speler.getByRole("button", { name: "Terug naar de lobby" }),
  ).toHaveCount(0);
  await speler.getByRole("button", { name: "Volgende speler" }).click();
  await expect(
    speler.getByRole("heading", { name: "Kies je naam" }),
  ).toBeVisible();

  await context.close();
});

test("een lange spelersnaam past op een smal scherm", async ({ page }) => {
  await seedAllePanelen(page);
  const langeNaam = "EenHeleLangeSpelersnaamZonderEnkeleSpatieOfStreep";
  await seedTestSessie(page, "live", true);
  await page.goto("/spelleider/?als=spelleider");
  await page.getByRole("button", { name: "Start de test" }).click();
  await page.setViewportSize({ width: 320, height: 800 });

  await expect(page.getByText(langeNaam, { exact: true }).first()).toBeVisible();
  await geenOverloop(page, "de spelerslijst met een lange naam");

  await page.getByRole("button", { name: "Sluit de test" }).click();
  await page
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Sluit de test" })
    .click();
  await expect(
    page.locator(".test-paneel td").filter({ hasText: langeNaam }),
  ).toBeVisible();
  await expect(page.locator(".test-paneel thead")).toBeHidden();
  const spelerCel = await page
    .locator(".test-paneel tbody tr")
    .first()
    .locator("td")
    .nth(1)
    .boundingBox();
  expect(spelerCel?.width ?? 0, "breedte van de spelerskolom").toBeGreaterThan(70);
  const tiamoNaam = page
    .locator(".test-paneel .tabel-naam")
    .filter({ hasText: "Tiamo" })
    .first();
  const naamBox = await tiamoNaam.boundingBox();
  expect(naamBox?.height ?? 0, "hoogte van een korte spelersnaam").toBeLessThanOrEqual(26);
  await geenOverloop(page, "de uitslag met een lange naam");

  await page.setViewportSize({ width: 640, height: 800 });
  await expect(
    page.locator(".test-paneel thead"),
    "de ranglijst is ook op 640 pixels een kaartweergave",
  ).toBeHidden();
  const keuzesBox = await page.locator(".afvaller .keuzes").boundingBox();
  const geenBox = await page.locator(".afvaller .keuze.geen").boundingBox();
  expect(
    geenBox?.width ?? 0,
    "Geen afvaller vult de laatste rij",
  ).toBeGreaterThanOrEqual((keuzesBox?.width ?? 0) - 2);
  await geenOverloop(page, "de kaartweergave op 640 pixels");
});

test("de uitslag heeft herkenbare blokken, grote koppen en eigen vraagscores", async ({
  page,
}) => {
  await seedAllePanelen(page);
  await seedTestSessie(page, "live");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/spelleider/?als=spelleider");
  await page.getByRole("button", { name: "Start de test" }).click();
  await page.getByRole("button", { name: "Sluit de test" }).click();
  await page
    .locator(".test-paneel .bevestig")
    .getByRole("button", { name: "Sluit de test" })
    .click();
  await expect(page.getByRole("heading", { name: "Uitslag" })).toBeVisible();

  const paneel = page.locator(".test-paneel");
  await expect(paneel.locator("thead"), "de ranglijst is op 1280 pixels een tabel").toBeVisible();
  const tussenruimte = await paneel.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).rowGap),
  );
  expect(tussenruimte, "verticale ruimte tussen de delen").toBeGreaterThanOrEqual(32);

  const kopgrootte = await paneel
    .locator("h2")
    .first()
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
  expect(kopgrootte, "grootte van de hoofdkop").toBeGreaterThanOrEqual(30);

  const blokken = paneel.locator(".resultaatblok");
  expect(await blokken.count()).toBeGreaterThanOrEqual(3);
  const eersteBlok = await blokken.first().evaluate((element) => {
    const stijl = getComputedStyle(element);
    return {
      achtergrond: stijl.backgroundColor,
      padding: Number.parseFloat(stijl.paddingTop),
    };
  });
  expect(eersteBlok.achtergrond).not.toBe("rgba(0, 0, 0, 0)");
  expect(eersteBlok.padding).toBeGreaterThanOrEqual(20);

  const blokKoppen = await blokken.locator("h3").evaluateAll((elementen) =>
    elementen.map((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    ),
  );
  expect(Math.min(...blokKoppen), "grootte van blokkoppen").toBeGreaterThanOrEqual(22);

  const vragen = paneel.locator(".analyse-rij");
  expect(await vragen.count()).toBe(3);
  await expect(vragen.first().locator(".analyse-icoon")).toHaveText("1");
  const vraagAchtergrond = await vragen.first().evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  expect(vraagAchtergrond).not.toBe("rgba(0, 0, 0, 0)");

  const balk = vragen.first().locator(".analyse-balk");
  const balkBox = await balk.boundingBox();
  expect(balkBox?.width ?? 0, "breedte van de vraagbalk").toBeGreaterThan(400);
  const balkKleur = await balk
    .locator("span")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(balkKleur).not.toBe("rgba(0, 0, 0, 0)");
  const percentageGrootte = await vragen
    .first()
    .locator(".analyse-percentage")
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
  expect(percentageGrootte).toBeLessThanOrEqual(14);

  const kandidaat = paneel.locator(".afvaller .keuze.kandidaat").first();
  const geen = paneel.locator(".afvaller .keuze.geen");
  await expect(kandidaat).toBeVisible();
  await expect(geen).toBeVisible();
  const [kandidaatKleur, geenKleur] = await Promise.all([
    kandidaat.evaluate((element) => getComputedStyle(element).backgroundColor),
    geen.evaluate((element) => getComputedStyle(element).backgroundColor),
  ]);
  expect(kandidaatKleur).not.toBe(geenKleur);
  const kandidaatBox = await kandidaat.boundingBox();
  expect(kandidaatBox?.height ?? 0, "grootte van een afvallerkeuze").toBeGreaterThanOrEqual(44);
  await expect(kandidaat.locator(".avatar")).toBeVisible();
  await expect(geen.locator("svg")).toBeVisible();

  const keuzesBox = await paneel.locator(".afvaller .keuzes").boundingBox();
  expect(keuzesBox?.width ?? 0, "breedte van de afvallerkeuzes").toBeGreaterThan(600);

  await geenOverloop(page, "de nieuwe uitslagindeling");
});
