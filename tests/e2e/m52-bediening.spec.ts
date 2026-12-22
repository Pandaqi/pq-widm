import { expect, test, type Page } from "@playwright/test";
import { seedAllePanelen, seedAlleenLokaal, seedTestSessie } from "./helpers";

async function spelleider(page: Page, breed = 1280): Promise<void> {
  await page.setViewportSize({ width: breed, height: 850 });
  await seedAllePanelen(page);
  await seedTestSessie(page);
  await page.goto("/spelleider/?als=spelleider");
  await expect(page.locator(".spelleider-pagina")).toBeVisible();
}

async function geenOverloop(page: Page): Promise<void> {
  const overloop = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overloop).toBeLessThanOrEqual(0);
}

test("met de snelbalk sta je in een tik bij de test", async ({ page }) => {
  await spelleider(page);
  const balk = page.getByRole("navigation", { name: "Snel naar" });
  await balk.getByRole("button", { name: "De test" }).click();
  await expect(page.getByRole("button", { name: "Start de test" })).toBeInViewport();
  await expect(balk).toBeInViewport();
});

test("de avond afsluiten staat onderaan, na alle panelen", async ({ page }) => {
  await spelleider(page);
  const afronden = await page
    .getByRole("button", { name: "Rond de avond af" })
    .boundingBox();
  const test_ = await page.getByRole("button", { name: "Start de test" }).boundingBox();
  expect(afronden!.y).toBeGreaterThan(test_!.y);
});

test("de spelleiderpagina past op 320 pixels", async ({ page }) => {
  await spelleider(page, 320);
  await geenOverloop(page);
});

for (const [naam, pad] of [
  ["editor", "/editor/"],
  ["instellingen", "/instellingen/"],
  ["hulp", "/#/help"],
  ["thema", "/thema/?als=spelleider"],
] as const) {
  test(`${naam} heeft een toneelkop en past op 320 pixels`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await seedAlleenLokaal(page);
    await page.goto(pad);
    await expect(page.locator(".pagina-toneel h1")).toBeVisible();
    await geenOverloop(page);
  });
}

test("elk thema laat zijn kleuren zien", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/thema/?als=spelleider");
  await expect(page.locator(".thema-stalen")).toHaveCount(3);
});

test("de hulp legt de avond uit zonder internet", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/#/help");
  await expect(page.getByRole("heading", { name: "Zo speel je een avond" })).toBeVisible();
  await expect(page.locator(".hulp-stap")).toHaveCount(5);
  await page.getByText("Een telefoon komt niet binnen").click();
  await expect(page.getByText("Zet beide apparaten op hetzelfde wifi")).toBeVisible();
});

test("een nieuwe speler kan lezen hoe het spel werkt", async ({ page }) => {
  await page.goto("/speler/?als=speler");
  await page.getByText("Nieuw hier? Zo werkt het").click();
  await expect(page.getByText("Een van jullie is de mol")).toBeVisible();
});

test("een reservekopie zet pakketten en avonden terug", async ({ page }) => {
  await seedAlleenLokaal(page);
  await page.goto("/");
  await page.locator(".start-kaart--demo").click();
  await page.locator(".pakket-start").waitFor();
  await page.goto("/instellingen/");

  const wacht = page.waitForEvent("download");
  await page.getByRole("button", { name: "Maak een reservekopie" }).click();
  const download = await wacht;
  expect(download.suggestedFilename()).toMatch(/reservekopie.*\.zip$/);
  const pad = await download.path();

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator("input[data-herstel]").setInputFiles({
    name: "reservekopie.zip",
    mimeType: "application/zip",
    buffer: (await import("node:fs")).readFileSync(pad),
  });
  await expect(page.getByText(/1 pakket teruggezet/)).toBeVisible();
  await page.goto("/");
  await page.locator(".hub > section", { has: page.locator("#pakketten-kop") }).click();
  await expect(page.getByRole("heading", { name: "De Verdwenen Burgemeester" }).first()).toBeVisible();
});

/** De ruimte in pixels tussen opeenvolgende zichtbare blokken in een lijst. */
async function tussenruimtes(page: Page, houder: string): Promise<number[]> {
  return page.locator(houder).evaluate((element) => {
    const vakken = [...element.children]
      .map((kind) => kind.getBoundingClientRect())
      .filter((vak) => vak.height > 0);
    return vakken.slice(1).map((vak, index) => Math.round(vak.top - vakken[index]!.bottom));
  });
}

test("de nabespreking heeft rustige afstanden en een kop over de volle breedte", async ({
  page,
}) => {
  await spelleider(page);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Rond de avond af" }).click();
  await expect(page.locator(".afterparty-pagina")).toBeVisible();

  // Meet de zichtbare vlakken zelf. Een omhullend blok kan marge verstoppen.
  const ruimtes = await page.evaluate(() => {
    const vakken = [
      ...document.querySelectorAll(
        ".afterparty-pagina :is(header.afterparty-kop, section:has(> .paneel-kop))",
      ),
    ].map((vlak) => vlak.getBoundingClientRect());
    return vakken.slice(1).map((vak, index) => Math.round(vak.top - vakken[index]!.bottom));
  });
  expect(Math.max(...ruimtes)).toBeLessThanOrEqual(44);
  expect(Math.min(...ruimtes)).toBeGreaterThanOrEqual(36);

  const pagina = await page.locator(".afterparty-pagina").boundingBox();
  const kop = await page.locator(".afterparty-kop").boundingBox();
  expect(Math.abs(kop!.width - pagina!.width)).toBeLessThanOrEqual(1);
});

test("het dashboard stapelt geen dubbele witruimte", async ({ page }) => {
  await spelleider(page);
  for (const houder of [".dashboard", ".spelleider-pagina"]) {
    const ruimtes = await tussenruimtes(page, houder);
    expect(Math.max(...ruimtes), houder).toBeLessThanOrEqual(44);
  }
});

test("instellingen stapelt geen dubbele witruimte", async ({ page }) => {
  await page.goto("/instellingen/");
  await expect(page.locator("section.instellingen")).toBeVisible();
  const ruimtes = await tussenruimtes(page, "section.instellingen");
  expect(Math.max(...ruimtes)).toBeLessThanOrEqual(44);
});
