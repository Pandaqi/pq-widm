import { expect, test, type Page } from "@playwright/test";
import { seedAlleenLokaal } from "./helpers";

async function open(page: Page, breed = 1280, hoog = 900): Promise<void> {
  await page.setViewportSize({ width: breed, height: hoog });
  await seedAlleenLokaal(page);
  await page.goto("/");
}

async function geenOverloop(page: Page): Promise<void> {
  const overloop = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overloop).toBeLessThanOrEqual(0);
}

test("de startpagina heeft een binnenkomer met de mol", async ({ page }) => {
  await open(page);
  await expect(page.locator(".hero [data-mascotte]")).toBeVisible();
  await expect(page.locator(".hero-vraag")).toBeVisible();
});

test("het standaardthema gebruikt een eigen letter", async ({ page }) => {
  await open(page);
  const geladen = await page.evaluate(async () => {
    await document.fonts.ready;
    const kop = getComputedStyle(document.querySelector("h1")!).fontFamily;
    return { kop, ok: document.fonts.check('900 2rem "PQ Recursive"') };
  });
  expect(geladen.kop).toContain("PQ Recursive");
  expect(geladen.ok).toBe(true);
});

test("de demo zegt dat je daar begint", async ({ page }) => {
  await open(page);
  await expect(page.locator(".start-kaart--demo")).toContainText("Begin hier");
});

test("dichte onderdelen zijn tegels naast elkaar, niet lege balken", async ({
  page,
}) => {
  await open(page);
  const tegels = page.locator(".hub > section.is-ingeklapt");
  await expect(tegels).toHaveCount(3);
  const vakken = await tegels.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().top),
  );
  expect(Math.max(...vakken) - Math.min(...vakken)).toBeLessThan(2);
  for (const tegel of await tegels.all()) {
    await expect(tegel.locator(".paneel-lokker")).toBeVisible();
  }
  await geenOverloop(page);
});

test("de hele tegel opent het onderdeel", async ({ page }) => {
  await open(page);
  const tegel = page.locator(".hub > section", { has: page.locator("#tools-kop") });
  await tegel.click();
  await expect(tegel).not.toHaveClass(/is-ingeklapt/);
  await expect(tegel.locator(".tool-rij").first()).toBeVisible();
});

test("de startpagina past op 320 pixels", async ({ page }) => {
  await open(page, 320, 700);
  await geenOverloop(page);
});

test("een pakket opent met een affiche en de startknop erin", async ({ page }) => {
  await open(page, 375, 740);
  await page.locator(".start-kaart--demo").click();
  await expect(page.locator(".pakket-affiche .pakket-start")).toBeInViewport();
  await geenOverloop(page);
});

test("de speler krijgt een groot codeveld en de mol", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/speler/?als=speler");
  await expect(page.locator(".speler-form [data-mascotte]")).toBeVisible();
  const maat = await page
    .locator("#kamer-code")
    .evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
  expect(maat).toBeGreaterThanOrEqual(28);
  await geenOverloop(page);
});

test("de volgende opdracht staat in de schijnwerper", async ({ page }) => {
  await open(page);
  await page.locator(".start-kaart--demo").click();
  await page.locator(".pakket-start").click();
  for (let stap = 0; stap < 6; stap += 1) {
    const verder = page.getByRole("button", { name: /^(Volgende|Start avond)$/ });
    if (await page.locator(".dashboard").isVisible()) break;
    await verder.last().click();
  }
  const kaart = page.locator(".nu-kaart");
  await expect(kaart).toBeVisible();
  const maten = await kaart.evaluate((node) => ({
    breed: node.getBoundingClientRect().width,
    vol: node.closest(".dashboard")!.getBoundingClientRect().width,
    beeld: getComputedStyle(node).backgroundImage,
  }));
  expect(maten.breed).toBeGreaterThan(maten.vol - 2);
  expect(maten.beeld).toContain("gradient");
});

test("de wizard laat zien hoe ver je bent", async ({ page }) => {
  await open(page);
  await page.getByRole("link", { name: /Nieuwe avond maken/ }).click();
  await expect(page.locator(".wizard [data-mascotte]")).toBeVisible();
  const vulling = page.locator(".wizard-voortgang span");
  const begin = (await vulling.boundingBox())!.width;
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect
    .poll(async () => (await vulling.boundingBox())!.width)
    .toBeGreaterThan(begin);
  await geenOverloop(page);
});

test("elke voorbeeldavond heeft een gekleurde omslag en gewone woorden", async ({
  page,
}) => {
  await open(page);
  await page.locator(".hub > section", { has: page.locator("#galerij-kop") }).click();
  const kaarten = page.locator(".galerij-kaart");
  await expect(kaarten).toHaveCount(3);
  const omslagen = await page
    .locator(".galerij-omslag")
    .evaluateAll((nodes) => nodes.map((n) => getComputedStyle(n).backgroundImage));
  expect(new Set(omslagen).size).toBe(3);
  await expect(page.locator(".galerij-kaarten")).not.toContainText("thema: widm");
  await expect(page.getByText(/^Licentie/).first()).toBeHidden();
});

test("de knoppen op het affiche zijn licht van tekst", async ({ page }) => {
  await open(page);
  await page.locator(".start-kaart--demo").click();
  const kleur = await page
    .locator(".pakket-affiche")
    .getByRole("button", { name: "Testloop" })
    .evaluate((node) => getComputedStyle(node).color);
  expect(kleur).toBe("rgb(255, 255, 255)");
});

test("de themapagina noemt de speelse letter bij zijn naam", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/thema/?als=spelleider");
  await expect(page.locator(".thema-editor, main").locator("select").filter({ hasText: "Speels" }).first()).toBeVisible();
});
