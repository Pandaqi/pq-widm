import { expect, test } from "@playwright/test";
import {
  openPaneel,
  seedAlleenLokaal,
  seedTestSessie,
} from "./helpers";

async function openDemo(page: import("@playwright/test").Page) {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-detail")).toBeVisible();
}

test("alle pakketsecties staan plat op de pagina", async ({ page }) => {
  await openDemo(page);

  const secties = page.locator(
    ".pakket-detail > section:has(> .paneel-kop):not(.diagnoseblok)",
  );
  expect(await secties.count()).toBeGreaterThan(3);

  const vlakken = await secties.evaluateAll((nodes) =>
    nodes.map((node) => {
      const stijl = getComputedStyle(node);
      return {
        achtergrond: stijl.backgroundColor,
        rand: stijl.borderTopWidth,
        padding: stijl.paddingTop,
      };
    }),
  );
  for (const vlak of vlakken) {
    expect(vlak.achtergrond).toBe("rgba(0, 0, 0, 0)");
    expect(vlak.rand).toBe("0px");
    expect(vlak.padding).toBe("0px");
  }

  const maten = await Promise.all(
    ["Spelers", "Het gemeentehuis", "De Test", "Printmateriaal"].map(
      async (naam) => {
        const kop = page.getByRole("heading", { name: naam, exact: true });
        await expect(kop).toBeVisible();
        return kop.evaluate((node) => getComputedStyle(node).fontSize);
      },
    ),
  );
  expect(new Set(maten).size).toBe(1);

  const start = page.locator(".pakket-start");
  const tweede = page.getByRole("button", { name: "Testloop", exact: true });
  const startKleur = await start.evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );
  const tweedeKleur = await tweede.evaluate(
    (node) => getComputedStyle(node).backgroundColor,
  );
  expect(startKleur).not.toBe(tweedeKleur);
  expect(tweedeKleur).toBe("rgba(0, 0, 0, 0)");
});

test("het dashboard houdt kleine en grote ruimtes uit elkaar", async ({
  page,
}) => {
  await seedTestSessie(page);
  await page.goto("/");
  await expect(page.locator(".dashboard")).toBeVisible();

  const sectieGap = await page
    .locator(".dashboard")
    .evaluate((node) => parseFloat(getComputedStyle(node).rowGap));
  const deelGap = await page
    .locator(".dash-grid")
    .evaluate((node) => parseFloat(getComputedStyle(node).rowGap));
  expect(sectieGap).toBe(40);
  expect(deelGap).toBe(20);

  const knop = page.getByRole("button", {
    name: "Kies welke panelen zichtbaar zijn",
  });
  const icoonGap = await knop.evaluate(
    (node) => parseFloat(getComputedStyle(node).columnGap),
  );
  expect(icoonGap).toBeGreaterThanOrEqual(8);

  await page.setViewportSize({ width: 390, height: 900 });
  const titel = page.getByRole("heading", { name: "Dashboard", level: 1 });
  const titelBox = await titel.boundingBox();
  const knopBox = await knop.boundingBox();
  const rijBox = await page.locator(".titelrij").boundingBox();
  expect(knopBox?.width ?? 0).toBeGreaterThan((rijBox?.width ?? 0) * 0.9);
  expect(knopBox?.y ?? 0).toBeGreaterThanOrEqual(
    (titelBox?.y ?? 0) + (titelBox?.height ?? 0) - 1,
  );
});

test("de plus van Zelf schrijven staat precies in het midden", async ({
  page,
}) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await openPaneel(page, "Pakketten");

  const cirkel = page.locator(".kaart--nieuw .kaart-plus");
  const icoon = cirkel.locator("svg");
  await expect(cirkel).toBeVisible();
  await expect(icoon).toHaveCount(1);
  const cirkelBox = await cirkel.boundingBox();
  const icoonBox = await icoon.boundingBox();
  const cirkelMiddenX = (cirkelBox?.x ?? 0) + (cirkelBox?.width ?? 0) / 2;
  const cirkelMiddenY = (cirkelBox?.y ?? 0) + (cirkelBox?.height ?? 0) / 2;
  const icoonMiddenX = (icoonBox?.x ?? 0) + (icoonBox?.width ?? 0) / 2;
  const icoonMiddenY = (icoonBox?.y ?? 0) + (icoonBox?.height ?? 0) / 2;
  expect(Math.abs(cirkelMiddenX - icoonMiddenX)).toBeLessThanOrEqual(1);
  expect(Math.abs(cirkelMiddenY - icoonMiddenY)).toBeLessThanOrEqual(1);
});

test("een hulpmiddel gebruikt de volle breedte en heeft lucht boven de kop", async ({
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
  page.once("dialog", (dialog) => void dialog.accept());
  await hubRegio.getByRole("button", { name: "Stop met editen" }).click();
  await openPaneel(page, "Hulpmiddelen");
  await page.getByRole("link", { name: /^Timer/ }).click();

  const modus = page.locator(".tool-modus");
  const inhoud = page.locator(".tool-pane");
  await expect(modus).toBeVisible();
  await expect(inhoud).toBeVisible();

  const stijl = await modus.evaluate((node) => {
    const waarde = getComputedStyle(node);
    return {
      rand: waarde.borderTopWidth,
      achtergrond: waarde.backgroundColor,
    };
  });
  expect(parseFloat(stijl.rand)).toBeGreaterThan(0);
  expect(stijl.achtergrond).not.toBe("rgba(0, 0, 0, 0)");

  const icoon = page.locator(".tool-modus-icoon");
  const tekst = page.locator(".tool-modus-tekst");
  const icoonBox = await icoon.boundingBox();
  const tekstBox = await tekst.boundingBox();
  expect((icoonBox?.x ?? 0) + (icoonBox?.width ?? 0)).toBeLessThanOrEqual(
    (tekstBox?.x ?? 0) + 1,
  );

  const modusBox = await modus.boundingBox();
  const inhoudBox = await inhoud.boundingBox();
  expect(inhoudBox?.y ?? 0).toBeGreaterThanOrEqual(
    (modusBox?.y ?? 0) + (modusBox?.height ?? 0) + 24,
  );

  const mainBreedte = await page
    .locator("main")
    .evaluate((node) => node.getBoundingClientRect().width);
  expect(inhoudBox?.width ?? 0).toBeGreaterThan(mainBreedte * 0.9);

  await page.setViewportSize({ width: 320, height: 900 });
  const overloop = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overloop).toBeLessThanOrEqual(1);
});
